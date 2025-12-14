import dotenv from 'dotenv';
import pg from 'pg';
import dns from 'dns';

dotenv.config();

// Force IPv4 only (disable IPv6)
dns.setDefaultResultOrder('ipv4first');

const { Pool } = pg;

// Create a connection pool with timeout settings
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    },
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
    max: 10,
    // Force IPv4
    host: process.env.DATABASE_URL?.match(/@([^/]+)/)?.[1]?.split(':')[0]
});

const testDB = async () => {
    try {
        console.log('🔌 Attempting to connect to database...');
        console.log('📍 Database URL:', process.env.DATABASE_URL ? 'Configured ✓' : 'Missing ✗');
        
        // Try with shorter timeout first
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Connection timeout after 15s')), 15000)
        );
        
        const connectPromise = (async () => {
            const client = await pool.connect();
            const result = await client.query('SELECT version()');
            client.release();
            return result;
        })();
        
        const result = await Promise.race([connectPromise, timeoutPromise]);
        console.log(' Database connected successfully!');
        console.log(' Database version:', result.rows[0].version);
        return true;
    } catch (error) {
        console.error(' Database connection failed');
        console.error(' Error:', error.code || error.message);
        
        if (error.code === 'ETIMEDOUT' || error.code === 'ENETUNREACH') {
            console.log('\n⚠️  NETWORK CONNECTIVITY ISSUE DETECTED');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('Your network/firewall is blocking PostgreSQL port 5432');
            console.log('\n🔧 SOLUTIONS:');
            console.log('1. Try connecting from a different network (mobile hotspot)');
            console.log('2. Check if your ISP blocks port 5432');
            console.log('3. Create a new database in a different region:');
            console.log('   → https://console.neon.tech');
            console.log('   → Choose US or Europe region instead of South America');
            console.log('4. Use HTTP-based database service (no port blocking)');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        }
        
        console.log('⚠️  Server will continue running, but database operations will fail.');
        return false;
    }
}

// Helper function for queries
const query = async (text, params) => {
    try {
        const result = await pool.query(text, params);
        return result.rows;
    } catch (error) {
        console.error('Database query error:', error.message);
        throw error;
    }
};

export { testDB, pool, query };