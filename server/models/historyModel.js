
const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  chartType: String,
  chartData: Object,
  chartOptions: Object,
}, { timestamps: true });

module.exports = mongoose.model("History", historySchema);
