const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Function to connect to MongoDB
const connectDB = async () => {
  try {
    // Establish connection with MongoDB using the URI stored in the environment variable
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err.message);
    // Exit the process with a failure status code
    process.exit(1);
  }
};

// Export the connectDB function so it can be used in other files
module.exports = connectDB;
