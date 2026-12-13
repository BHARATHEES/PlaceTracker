import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/placetrack';

export async function connectDB() {
  await mongoose.connect(MONGO_URI);
  console.log(`MongoDB connected to ${MONGO_URI}`);
}
