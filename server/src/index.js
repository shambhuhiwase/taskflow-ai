import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const { PORT = 5000, MONGODB_URI, JWT_SECRET } = process.env;
if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Missing required env vars: MONGODB_URI and JWT_SECRET');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on port ${PORT}`)))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
