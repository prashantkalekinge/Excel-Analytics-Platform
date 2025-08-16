const express = require('express');
const router = express.Router();
const { saveChart, getCharts } = require('../controllers/chartController');
const auth = require('../middleware/authMiddleware');

router.post('/save', auth, saveChart);
router.get('/history', auth, getCharts);

module.exports = router;
