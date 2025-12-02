const User = require("../models/User");

exports.updateUser = async (req, res) => {
  try {
    // Ensure user is logged in
    if (!req.session.user) {
      return res.redirect("/");
    }

    const { name, email, password } = req.body;

    const user = await User.findById(req.session.user._id);
    if (!user) {
      return res.status(404).send("User not found");
    }

    user.name = name;
    user.email = email;

    // Let your User model's pre-save hook handle hashing
    if (password && password.length >= 8) {
      user.password = password;
    }

    await user.save();

    // Store only safe info in the session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.redirect("/profile");
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).send("Error updating profile");
  }
};
