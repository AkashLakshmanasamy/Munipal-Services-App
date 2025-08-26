import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/municipality";

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ 
      $or: [
        { username: "murugan" },
        { email: "murugan@gmail.com" }
      ]
    });

    if (existingAdmin) {
      console.log("Admin account already exists!");
      console.log("Username: murugan");
      console.log("Email: murugan@gmail.com");
      console.log("Password: 123456");
      console.log("Role: admin");
      process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("123456", salt);

    // Create admin user
    const adminUser = await User.create({
      username: "murugan",
      email: "murugan@gmail.com",
      password: hashedPassword,
      role: "admin",
      isActive: true
    });

    console.log("✅ Admin account created successfully!");
    console.log("Username: murugan");
    console.log("Email: murugan@gmail.com");
    console.log("Password: 123456");
    console.log("Role: admin");
    console.log("User ID:", adminUser._id);

  } catch (error) {
    console.error("❌ Error creating admin account:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  }
}

createAdmin();
