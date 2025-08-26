import { Router } from "express";
import User from "../models/User.js";
import { generateToken, authenticateToken, requireAdmin } from "../middleware/auth.js";
import { sendEmail, buildDecisionEmail } from "../utils/mailer.js";

const router = Router();

// Admin Registration (protected - only existing admins can create new admins)
router.post("/register", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, email, password, confirmPassword, adminCode } = req.body;

    // Validation
    if (!username || !email || !password || !confirmPassword || !adminCode) {
      return res.status(400).json({ ok: false, error: "All fields are required" });
    }

    // Verify admin code (you can set this in environment variables)
    const ADMIN_CODE = process.env.ADMIN_CODE || "ADMIN2025";
    if (adminCode !== ADMIN_CODE) {
      return res.status(400).json({ ok: false, error: "Invalid admin code" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ ok: false, error: "Passwords do not match" });
    }

    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: "Password must be at least 6 characters" });
    }

    if (username.length < 3) {
      return res.status(400).json({ ok: false, error: "Username must be at least 3 characters" });
    }

    // Check if username or email already exists
    const existingUser = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    });

    if (existingUser) {
      if (existingUser.username === username.toLowerCase()) {
        return res.status(400).json({ ok: false, error: "Username already exists" });
      }
      if (existingUser.email === email.toLowerCase()) {
        return res.status(400).json({ ok: false, error: "Email already exists" });
      }
    }

    // Create admin user
    const adminUser = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "admin"
    });

    // Generate token
    const token = generateToken(adminUser._id);

    // Send welcome email
    try {
      await sendEmail(
        adminUser.email,
        "Welcome to Municipality Admin Portal",
        buildDecisionEmail({
          title: "Welcome to Municipality Admin Portal",
          status: "registered",
          details: `Hello ${adminUser.username},<br><br>Your admin account has been successfully created. You now have access to the administrative functions of the municipality portal.`
        })
      );
    } catch (emailError) {
      console.error("Failed to send admin welcome email:", emailError);
    }

    res.status(201).json({
      ok: true,
      message: "Admin registered successfully",
      token,
      user: {
        id: adminUser._id,
        username: adminUser.username,
        email: adminUser.email,
        role: adminUser.role
      }
    });

  } catch (error) {
    console.error("Admin registration error:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        ok: false, 
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
      });
    }
    res.status(500).json({ ok: false, error: "Admin registration failed" });
  }
});

// Admin Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ ok: false, error: "Username and password are required" });
    }

    // Find admin by username or email
    const adminUser = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: username.toLowerCase() }
      ],
      role: "admin"
    });

    if (!adminUser || !adminUser.isActive) {
      return res.status(401).json({ ok: false, error: "Invalid admin credentials" });
    }

    // Check password
    const isPasswordValid = await adminUser.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ ok: false, error: "Invalid admin credentials" });
    }

    // Generate token
    const token = generateToken(adminUser._id);

    res.json({
      ok: true,
      message: "Admin login successful",
      token,
      user: {
        id: adminUser._id,
        username: adminUser.username,
        email: adminUser.email,
        role: adminUser.role
      }
    });

  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ ok: false, error: "Admin login failed" });
  }
});

// Create initial admin (first time setup)
router.post("/setup", async (req, res) => {
  try {
    const { username, email, password, confirmPassword, adminCode } = req.body;

    // Validation
    if (!username || !email || !password || !confirmPassword || !adminCode) {
      return res.status(400).json({ ok: false, error: "All fields are required" });
    }

    // Verify admin code
    const ADMIN_CODE = process.env.ADMIN_CODE || "ADMIN2025";
    if (adminCode !== ADMIN_CODE) {
      return res.status(400).json({ ok: false, error: "Invalid admin code" });
    }

    // Check if any admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      return res.status(400).json({ ok: false, error: "Admin already exists. Use regular admin registration." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ ok: false, error: "Passwords do not match" });
    }

    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: "Password must be at least 6 characters" });
    }

    if (username.length < 3) {
      return res.status(400).json({ ok: false, error: "Username must be at least 3 characters" });
    }

    // Check if username or email already exists
    const existingUser = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    });

    if (existingUser) {
      if (existingUser.username === username.toLowerCase()) {
        return res.status(400).json({ ok: false, error: "Username already exists" });
      }
      if (existingUser.email === email.toLowerCase()) {
        return res.status(400).json({ ok: false, error: "Email already exists" });
      }
    }

    // Create initial admin
    const adminUser = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "admin"
    });

    // Generate token
    const token = generateToken(adminUser._id);

    // Send welcome email
    try {
      await sendEmail(
        adminUser.email,
        "Welcome to Municipality Admin Portal",
        buildDecisionEmail({
          title: "Welcome to Municipality Admin Portal",
          status: "registered",
          details: `Hello ${adminUser.username},<br><br>Your admin account has been successfully created. You now have access to the administrative functions of the municipality portal.`
        })
      );
    } catch (emailError) {
      console.error("Failed to send admin welcome email:", emailError);
    }

    res.status(201).json({
      ok: true,
      message: "Initial admin setup successful",
      token,
      user: {
        id: adminUser._id,
        username: adminUser.username,
        email: adminUser.email,
        role: adminUser.role
      }
    });

  } catch (error) {
    console.error("Admin setup error:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        ok: false, 
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
      });
    }
    res.status(500).json({ ok: false, error: "Admin setup failed" });
  }
});

export default router;
