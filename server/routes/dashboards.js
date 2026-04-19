const express = require('express');
const router = express.Router();
const Dashboard = require('../models/Dashboard');
const verifyToken = require('../middleware/auth');

// Save a dashboard
router.post('/save', verifyToken, async (req, res) => {
  try {
    const newDashboard = new Dashboard({
      ...req.body,
      userId: req.user.id
    });
    const saved = await newDashboard.save();
    res.json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save dashboard' });
  }
});

// Get user's dashboards
router.get('/', verifyToken, async (req, res) => {
  try {
    const dashboards = await Dashboard.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(dashboards);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboards' });
  }
});

module.exports = router;
