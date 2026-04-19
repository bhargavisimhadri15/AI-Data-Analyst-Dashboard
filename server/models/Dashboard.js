const mongoose = require('mongoose');

const dashboardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  data: { type: Array, required: true }, // The raw CSV data snippet or fully parsed
  columns: { type: Array, required: true },
  aiInsight: { type: String },
  chartData: { type: Array },
  chartType: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Dashboard', dashboardSchema);
