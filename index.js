import dotenv from 'dotenv';
import app from './src/app.js';
import { testDB } from './src/config/db.js';

dotenv.config();

// Test database connection
testDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});