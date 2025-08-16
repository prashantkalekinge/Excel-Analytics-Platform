const History = require("../models/History");

exports.saveHistory = async (req, res) => {
  try {
    const { title, chartType, data } = req.body;
    if (!chartType || !data) return res.status(400).json({ message: "chartType and data required" });
    const item = await History.create({ user: req.user.id, title: title || `${chartType} - ${new Date().toLocaleString()}`, chartType, data });
    res.status(201).json({ message: "Saved", item });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const items = await History.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ items });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await History.findOneAndDelete({ _id: id, user: req.user.id });
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted", id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};