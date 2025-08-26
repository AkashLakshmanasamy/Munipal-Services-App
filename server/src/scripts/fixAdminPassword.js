import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/municipality";

async function fixAdminPassword() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Delete existing admin user
    await User.deleteOne({ 
      $or: [
        { username: "murugan" },
        { email: "murugan@gmail.com" }
      ]
    });
    console.log("Deleted existing admin user");

    // Create new admin user (password will be hashed by the pre-save hook)
    const adminUser = await User.create({
      username: "murugan",
      email: "murugan@gmail.com",
      password: "123456",
      role: "admin",
      isActive: true
    });

    console.log("✅ Admin account recreated successfully!");
    console.log("Username: murugan");
    console.log("Email: murugan@gmail.com");
    console.log("Password: 123456");
    console.log("Role: admin");
    console.log("User ID:", adminUser._id);

    // Test the password
    const isPasswordValid = await adminUser.comparePassword("123456");
    console.log("Password test (123456):", isPasswordValid ? "✅ Valid" : "❌ Invalid");

  } catch (error) {
    console.error("❌ Error fixing admin password:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  }
}

fixAdminPassword();
