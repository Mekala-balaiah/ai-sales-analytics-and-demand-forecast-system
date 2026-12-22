const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Analytics = require("../models/Analytics");
const Business = require("../models/Business");
const { generateForecasts } = require("../services/forecastingService");
const { generateChatResponse } = require("../services/chatService");
const { repairPeakHoursFromRaw, repairCategoriesFromRaw } = require("../services/analyticsService");

// Get Analytics Dashboard Data
router.get("/:businessId", authMiddleware, async (req, res) => {
  try {
    const { businessId } = req.params;
    const business = await Business.findOne({ _id: businessId, ownerId: req.user.id });
    if (!business) return res.status(404).json({ message: "Business not found" });

    let analytics = await Analytics.findOne({ businessId });
    if (!analytics) {
      // Empty state
      return res.json({
        totalRevenue: 0,
        totalOrders: 0,
        growthPercent: 0,
        averageOrderValue: 0,
        salesOverTime: [],
        productPerformance: [],
        categoryDistribution: [],
        insights: [],
        predictions: []
      });
    }

    if (analytics.totalOrders > 0 && (!analytics.peakHours || analytics.peakHours.length <= 1)) {
      const repaired = await repairPeakHoursFromRaw(businessId);
      if (repaired) analytics = repaired;
    }

    const hasBadPersonalTraining = analytics.categoryDistribution?.some(c => c.category === "Personal Training") &&
      !analytics.productPerformance?.some(p => /personal training|trainer|\bpt\b/i.test(p.product));
    if (analytics.totalOrders > 0 && (hasBadPersonalTraining || !analytics.categoryDistribution || analytics.categoryDistribution.length === 0)) {
      const repairedCats = await repairCategoriesFromRaw(businessId);
      if (repairedCats) analytics = repairedCats;
    }

    res.json(analytics);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// Refresh Forecasts
router.post("/:businessId/forecast", authMiddleware, async (req, res) => {
  try {
    const { businessId } = req.params;
    const business = await Business.findOne({ _id: businessId, ownerId: req.user.id });
    if (!business) return res.status(404).json({ message: "Business not found" });

    const updatedAnalytics = await generateForecasts(businessId);
    res.json(updatedAnalytics || {});
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// Chat endpoint
router.post("/:businessId/chat", authMiddleware, async (req, res) => {
  try {
    const { businessId } = req.params;
    const { message, history, currency, language } = req.body;

    const business = await Business.findOne({ _id: businessId, ownerId: req.user.id });
    if (!business) return res.status(404).json({ message: "Business not found" });

    const analytics = await Analytics.findOne({ businessId });
    if (!analytics || analytics.totalRevenue === 0) {
      return res.json({ response: "It looks like you haven't uploaded any data yet. Please upload a dataset so I can analyze your business." });
    }

    const aiResponse = await generateChatResponse(analytics, message, history || [], currency || 'INR', language || 'English');
    res.json({ response: aiResponse });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

module.exports = router;
