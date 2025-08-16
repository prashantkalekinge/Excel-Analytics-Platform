const mongoose = require('mongoose');

const chartHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  chartType: String,
  chartData: Object
}, { timestamps: true });

module.exports = mongoose.model('ChartHistory', chartHistorySchema);
