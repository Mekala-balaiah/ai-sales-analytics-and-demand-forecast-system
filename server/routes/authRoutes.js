const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword });
    await user.save();

    const payload = { id: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid Credentials: User not found" });
    }

    if (!user.password) {
      return res.status(400).json({ message: "This account uses Google Sign-In. Please continue with Google." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid Credentials: Password mismatch" });

    const payload = { id: user.id };
    const secret = process.env.JWT_SECRET || "supersecretaianalyticskey123";
    const token = jwt.sign(payload, secret, { expiresIn: "1d" });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error("Login Route Server Error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// Google / Gmail Sign-In & Sign-Up
router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: "Google credential token is required." });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const tokenInfo = await verifyRes.json();

    if (!verifyRes.ok || tokenInfo.error || !tokenInfo.email) {
      return res.status(401).json({ message: "Invalid or expired Google token." });
    }

    if (process.env.GOOGLE_CLIENT_ID && tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: "Google token audience mismatch." });
    }

    if (tokenInfo.email_verified !== "true" && tokenInfo.email_verified !== true) {
      return res.status(401).json({ message: "Google email is not verified." });
    }

    const email = tokenInfo.email.toLowerCase();
    const name = tokenInfo.name || email.split("@")[0];
    const googleId = tokenInfo.sub;
    const avatar = tokenInfo.picture || "";

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        name,
        email,
        googleId,
        avatar,
        authProvider: "google"
      });
      await user.save();
    } else {
      let updated = false;
      if (!user.googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.avatar && avatar) {
        user.avatar = avatar;
        updated = true;
      }
      if (updated) await user.save();
    }

    const payload = { id: user.id };
    const secret = process.env.JWT_SECRET || "supersecretaianalyticskey123";
    const token = jwt.sign(payload, secret, { expiresIn: "1d" });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (err) {
    console.error("Google Auth Server Error:", err);
    res.status(500).json({ message: "Google authentication failed", error: err.message });
  }
});

module.exports = router;
