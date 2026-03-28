const express = require('express');
const router  = express.Router();
//const { protect }        = require('../middleware/authMiddleware');
const { getDashboardStats } = require('../controllers/dashboardController');

//router.use(protect);
router.use((req, res, next) => {
  req.provider = {
    id: 1, // change this to an existing provider id in your DB
  };
  next();
});

router.get('/stats', getDashboardStats);

module.exports = router;
