import {mongoose} from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Function to connect to MongoDB
const connectDB = async () => {
  try {
    // Establish connection with MongoDB using the URI stored in the environment variable
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err.message);
    // Exit the process with a failure status code
    process.exit(1);
  }
};

// Export the connectDB function so it can be used in other files
export default connectDB;
