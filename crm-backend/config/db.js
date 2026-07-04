const mongoose = require("mongoose");

const isMissingMongoUri = (value) => {
  if (!value) return true;
  const v = String(value).trim();
  return !v || v.includes("<username>") || v.includes("your_mongodb") || v.includes("cluster0.xxxxx");
};

const connectDB = async () => {
  try {
    if (isMissingMongoUri(process.env.MONGO_URI)) {
      console.warn("MongoDB URI not added yet. Server will run, but database routes will work after you add MONGO_URI in .env.");
      return false;
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
