const User = require("../models/User");

exports.signup = async (req, res) => {
  try {
    let { name, email, password } = req.body;

    // Normalize email
    if (email) email = email.trim().toLowerCase();

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).send("All fields are required.");
    }

    if (password.length < 8) {
      return res.status(400).send("Password must be at least 8 characters.");
    }

    // Check if user exists (case-insensitive)
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).send("Email is already registered.");
    }

    // Create new user (role always defaults to "user")
    const user = await User.create({ name, email, password });

    // Store session identity
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role, // IMPORTANT for admin access
    };

    res.redirect("/home");
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).send("Error during signup.");
  }
};

exports.login = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (email) email = email.trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).send("Email and password required.");
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).send("Invalid login credentials.");

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).send("Invalid login credentials.");

    // Store session identity
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.redirect("/home");
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).send("Error during login.");
  }
};

exports.logout = (req, res) => {
  // Clear session fully
  req.session.destroy(() => res.redirect("/"));
};
