import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Middleware to verify JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ ok: false, error: "Access token required" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");
    
    if (!user || !user.isActive) {
      return res.status(401).json({ ok: false, error: "Invalid or inactive user" });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ ok: false, error: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ ok: false, error: "Token expired" });
    }
    return res.status(500).json({ ok: false, error: "Authentication error" });
  }
};

// Middleware to check if user is admin
export const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ ok: false, error: "Admin access required" });
  }
  next();
};

// Middleware to check if user is regular user
export const requireUser = (req, res, next) => {
  if (req.user.role !== "user") {
    return res.status(403).json({ ok: false, error: "User access required" });
  }
  next();
};

// Generate JWT token
export const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};
