const express = require('express');
const router  = express.Router();
//const { protect } = require('../middleware/authMiddleware');
const {
  getRevenueAnalytics,
  getAppointmentAnalytics,
  getServicePopularity,
  getRatingTrend,
  getKpiSummary,
} = require('../controllers/analyticsController');

//router.use(protect);
router.use((req, res, next) => {
  req.provider = {
    id: 1, // change this to an existing provider id in your DB
  };
  next();
});
router.get('/revenue',             getRevenueAnalytics);
router.get('/appointments',        getAppointmentAnalytics);
router.get('/service-popularity',  getServicePopularity);
router.get('/rating',              getRatingTrend);
router.get('/kpi',                 getKpiSummary);

module.exports = router;
