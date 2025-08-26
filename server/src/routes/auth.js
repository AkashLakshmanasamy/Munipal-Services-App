import { Router } from "express";
import User from "../models/User.js";
import { generateToken, authenticateToken } from "../middleware/auth.js";
import { sendEmail, buildDecisionEmail } from "../utils/mailer.js";

const router = Router();

// User Registration
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({ ok: false, error: "All fields are required" });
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

    // Create user
    const user = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "user"
    });

    // Generate token
    const token = generateToken(user._id);

    // Send welcome email
    try {
      await sendEmail(
        user.email,
        "Welcome to Municipality Portal",
        buildDecisionEmail({
          title: "Welcome to Municipality Portal",
          status: "registered",
          details: `Hello ${user.username},<br><br>Your account has been successfully created. You can now access all the services provided by the municipality portal.`
        })
      );
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError);
    }

    res.status(201).json({
      ok: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        ok: false, 
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
      });
    }
    res.status(500).json({ ok: false, error: "Registration failed" });
  }
});

// User Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ ok: false, error: "Username and password are required" });
    }

    // Find user by username or email
    const user = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: username.toLowerCase() }
      ]
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ ok: false, error: "Invalid credentials" });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ ok: false, error: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      ok: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ ok: false, error: "Login failed" });
  }
});

// Get current user profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    res.json({
      ok: true,
      user: req.user
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ ok: false, error: "Failed to get profile" });
  }
});

// Update user profile
router.put("/profile", authenticateToken, async (req, res) => {
  try {
    const { email } = req.body;
    const updates = {};

    if (email && email !== req.user.email) {
      // Check if email already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ ok: false, error: "Email already exists" });
      }
      updates.email = email.toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ ok: false, error: "No updates provided" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true }
    ).select("-password");

    res.json({
      ok: true,
      message: "Profile updated successfully",
      user: updatedUser
    });

  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ ok: false, error: "Failed to update profile" });
  }
});

// Change password
router.put("/change-password", authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ ok: false, error: "All password fields are required" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ ok: false, error: "New passwords do not match" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ ok: false, error: "New password must be at least 6 characters" });
    }

    // Verify current password
    const user = await User.findById(req.user._id);
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ ok: false, error: "Current password is incorrect" });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      ok: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Password change error:", error);
    res.status(500).json({ ok: false, error: "Failed to change password" });
  }
});

export default router;
