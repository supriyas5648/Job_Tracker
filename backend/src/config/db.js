import mongoose from 'mongoose';

/**
 * Establishes a connection to MongoDB Atlas using the MONGO_URI env variable.
 * Exits the process if the connection fails so the app does not run in a
 * half-initialised state.
 */
export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[db] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('[db] MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB;
