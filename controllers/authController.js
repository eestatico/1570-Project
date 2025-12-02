const User = require("../models/User");

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).send("All fields are required.");
    }

    if (password.length < 8) {
      return res
        .status(400)
        .send("Password must be at least 8 characters long.");
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).send("Email already registered.");
    }

    const user = await User.create({ name, email, password });

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.redirect("/home");
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).send("Error signing up.");
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).send("Invalid login.");

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).send("Wrong password.");

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.redirect("/home");
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).send("Error logging in.");
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
};
