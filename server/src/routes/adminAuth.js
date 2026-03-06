import { Router } from "express";
import User from "../models/User.js";
import { generateToken, authenticateToken, requireAdmin } from "../middleware/auth.js";
import { sendEmail, buildDecisionEmail } from "../utils/mailer.js";

const router = Router();

router.post("/register", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, email, password, confirmPassword, adminCode } = req.body;

    if (!username || !email || !password || !confirmPassword || !adminCode) {
      return res.status(400).json({ ok: false, error: "All fields are required" });
    }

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

    const adminUser = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "admin"
    });

    const token = generateToken(adminUser._id);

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

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ ok: false, error: "Username and password are required" });
    }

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

    const isPasswordValid = await adminUser.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ ok: false, error: "Invalid admin credentials" });
    }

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

router.post("/setup", async (req, res) => {
  try {
    const { username, email, password, confirmPassword, adminCode } = req.body;

    if (!username || !email || !password || !confirmPassword || !adminCode) {
      return res.status(400).json({ ok: false, error: "All fields are required" });
    }

    const ADMIN_CODE = process.env.ADMIN_CODE || "ADMIN2025";
    if (adminCode !== ADMIN_CODE) {
      return res.status(400).json({ ok: false, error: "Invalid admin code" });
    }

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

    const adminUser = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "admin"
    });

    const token = generateToken(adminUser._id);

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
