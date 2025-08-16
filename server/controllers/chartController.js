const ChartHistory = require('../models/ChartHistory');

exports.saveChart = async (req, res) => {
  try {
    const chart = new ChartHistory({ ...req.body, userId: req.user.id });
    await chart.save();
    res.json(chart);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getCharts = async (req, res) => {
  try {
    const charts = await ChartHistory.find({ userId: req.user.id });
    res.json(charts);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};
