const express = require('express');
const {
  registerVisitor,
  getVisitors,
  getVisitorById,
  checkInVisitor,
  checkOutVisitor,
} = require('../controllers/visitorController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.route('/').post(registerVisitor).get(getVisitors);
router.get('/:id', getVisitorById);
router.post('/:id/checkin', checkInVisitor);
router.post('/:id/checkout', checkOutVisitor);

module.exports = router;
