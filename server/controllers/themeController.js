const User = require('../models/user');

exports.toggleTheme = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.theme = user.theme === 'light' ? 'dark' : 'light';
    await user.save();
    res.json({ theme: user.theme });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};
