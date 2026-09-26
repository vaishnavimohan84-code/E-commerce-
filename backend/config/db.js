const mongoose = require("mongoose");

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const isPlaceholderUri = (uri) => {
  return /<db_username>|<username>|<password>|your_copied_secret_here|cluster0\.mongodb\.net/i.test(uri);
};

const normalizeUri = (uri) => {
  const firstUri = uri.trim().split(/,\s*(?=mongodb(?:\+srv)?:\/\/)/i)[0];
  return firstUri;
};

const localUri = "mongodb://127.0.0.1:27017/ecommerce";

const connectDB = async (opts = {}) => {
  let uri = process.env.MONGO_URI;
  if (uri) {
    uri = normalizeUri(uri);
  }
  if (!uri || isPlaceholderUri(uri)) {
    console.warn(
      "MONGO_URI is missing or appears to contain placeholders. Falling back to local MongoDB at mongodb://127.0.0.1:27017/ecommerce"
    );
    uri = localUri;
  }

  const maxRetries = typeof opts.maxRetries === "number" ? opts.maxRetries : process.env.NODE_ENV === "production" ? 5 : 1;
  const retryDelay = typeof opts.retryDelay === "number" ? opts.retryDelay : 5000; // ms
  const connectionOptions = { serverSelectionTimeoutMS: process.env.NODE_ENV === "production" ? 10000 : 5000 };

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const conn = await mongoose.connect(uri, connectionOptions);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);
      if (attempt < maxRetries) {
        console.log(`Retrying MongoDB connection in ${retryDelay / 1000}s...`);
        await sleep(retryDelay);
      } else {
        console.error(
          `Could not connect to MongoDB after ${maxRetries} attempts. Continuing without DB connection.`
        );
      }
    }
  }

  if (process.env.NODE_ENV !== "production" && uri !== localUri) {
    try {
      await mongoose.connect(localUri, connectionOptions);
      console.log("MongoDB Connected: local development database");
    } catch (error) {
      console.error(`Local MongoDB fallback failed: ${error.message}`);
    }
  }
};

module.exports = connectDB;
