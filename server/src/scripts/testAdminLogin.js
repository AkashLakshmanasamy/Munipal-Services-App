import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/municipality";

async function testAdminLogin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Find admin user
    const adminUser = await User.findOne({ 
      $or: [
        { username: "murugan" },
        { email: "murugan@gmail.com" }
      ],
      role: "admin"
    });

    if (!adminUser) {
      console.log("❌ Admin user not found!");
      process.exit(1);
    }

    console.log("✅ Admin user found:");
    console.log("Username:", adminUser.username);
    console.log("Email:", adminUser.email);
    console.log("Role:", adminUser.role);
    console.log("Is Active:", adminUser.isActive);

    // Test password
    const isPasswordValid = await adminUser.comparePassword("123456");
    console.log("Password test (123456):", isPasswordValid ? "✅ Valid" : "❌ Invalid");

    // Test with wrong password
    const isWrongPasswordValid = await adminUser.comparePassword("wrongpassword");
    console.log("Password test (wrongpassword):", isWrongPasswordValid ? "❌ Should be invalid" : "✅ Correctly invalid");

  } catch (error) {
    console.error("❌ Error testing admin login:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  }
}

testAdminLogin();
