const express = require('express');
const { getDashboardStats, getRecentVisitors } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/recent', getRecentVisitors);

module.exports = router;
