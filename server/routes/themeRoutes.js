const express = require("express");
const router = express.Router();
const Theme = require("../models/Theme");

// Save theme preference
router.post("/save", async (req, res) => {
  try {
    const { userId, theme } = req.body;
    if (!userId || !theme) {
      return res.status(400).json({ message: "User ID and theme are required" });
    }

    let userTheme = await Theme.findOne({ userId });
    if (userTheme) {
      userTheme.theme = theme;
      await userTheme.save();
    } else {
      userTheme = new Theme({ userId, theme });
      await userTheme.save();
    }

    res.json({ message: "Theme preference saved", theme: userTheme.theme });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get theme preference
router.get("/:userId", async (req, res) => {
  try {
    const theme = await Theme.findOne({ userId: req.params.userId });
    res.json(theme || { theme: "light" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
