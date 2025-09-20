const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { initializeModels } = require("./models.js");

// Load environment variables
dotenv.config();

const connectDB = async () => {
  try {
    // Check if already connected
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return;
    }

    const mongoURI = process.env.DB_URL;

    if (!mongoURI) {
      throw new Error("DB_URL is not defined in environment variables");
    }

    const conn = await mongoose.connect(mongoURI, {
      // Optimize for serverless
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);

    // Initialize models after connection
    await initializeModels();
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    // Don't exit process in serverless environment
    if (process.env.VERCEL !== "1") {
      process.exit(1);
    }
  }
};

// Handle connection events
mongoose.connection.on("connected", () => {
  console.log("Mongoose connected to MongoDB Atlas");
});

mongoose.connection.on("error", (err) => {
  console.error("Mongoose connection error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("Mongoose disconnected from MongoDB Atlas");
});

// Graceful shutdown
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("MongoDB connection closed through app termination");
  process.exit(0);
});

module.exports = connectDB;
