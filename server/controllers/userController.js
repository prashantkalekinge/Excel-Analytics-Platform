const User = require("../models/User");
const path = require("path");

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, password, theme } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;
    if (theme) user.theme = theme;
    await user.save();
    res.json({ message: "Profile updated", user: await User.findById(req.user.id).select("-password") });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const relative = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(req.user.id, { avatar: relative }, { new: true }).select("-password");
    res.status(201).json({ message: "Avatar updated", user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};