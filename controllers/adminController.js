const User = require("../models/User");

module.exports = {
  // GET /admin/users
  async listUsers(req, res) {
    try {
      const users = await User.find({}).sort({ createdAt: -1 }).lean();
      res.render("admin/users", {
        users,
        currentUser: req.session.user,
      });
    } catch (err) {
      console.error("Admin listUsers error:", err);
      res.status(500).send("Internal server error");
    }
  },

  // POST /admin/users/:id/delete
  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      // prevent an admin from deleting themselves
      if (String(req.session.user._id) === String(id)) {
        return res.redirect("/admin/users");
      }

      await User.findByIdAndDelete(id);

      return res.redirect("/admin/users");
    } catch (err) {
      console.error("Admin deleteUser error:", err);
      res.status(500).send("Internal server error");
    }
  },
};
