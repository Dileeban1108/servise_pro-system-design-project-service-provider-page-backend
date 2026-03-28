const express = require('express');
const router  = express.Router();
//const { protect }  = require('../middleware/authMiddleware');
const {
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  getTodayAppointments,
} = require('../controllers/appointmentController');

//router.use(protect);
router.use((req, res, next) => {
  req.provider = {
    id: 1, // change this to an existing provider id in your DB
  };
  next();
});
router.get   ('/',          getAppointments);
router.get   ('/today',     getTodayAppointments);
router.get   ('/:id',       getAppointmentById);
router.patch ('/:id/status', updateAppointmentStatus);

module.exports = router;
