
const express = require('express');
const router = express.Router();
const History = require('../models/History');

router.get('/stats', async (req, res) => {
  try {
    const totalUploads = await History.countDocuments();
    const chartTypeAgg = await History.aggregate([
      { $group: { _id: '$chartType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);

    const topChartType = chartTypeAgg[0]?._id || 'N/A';
    const uniqueUsers = await History.distinct('userEmail');

    res.json({
      totalUploads,
      topChartType,
      totalUsers: uniqueUsers.length,
      users: uniqueUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
