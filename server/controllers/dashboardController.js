const Visitor = require('../models/Visitor');

const getTodayRange = () => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return { startOfToday, endOfToday };
};

const getDashboardStats = async (req, res, next) => {
  try {
    const { startOfToday, endOfToday } = getTodayRange();

    const [totalVisitorsToday, currentlyInside, checkedOutToday, pendingCheckIn] = await Promise.all([
      Visitor.countDocuments({
        $or: [
          { createdAt: { $gte: startOfToday, $lte: endOfToday } },
          { checkInTime: { $gte: startOfToday, $lte: endOfToday } },
        ],
      }),
      Visitor.countDocuments({ status: 'CHECKED_IN' }),
      Visitor.countDocuments({
        status: 'CHECKED_OUT',
        checkOutTime: { $gte: startOfToday, $lte: endOfToday },
      }),
      Visitor.countDocuments({ status: 'REGISTERED' }),
    ]);

    res.status(200).json({
      totalVisitorsToday,
      currentlyInside,
      checkedOutToday,
      pendingCheckIn,
    });
  } catch (error) {
    next(error);
  }
};

const getRecentVisitors = async (req, res, next) => {
  try {
    const visitors = await Visitor.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('registeredBy', 'name email');

    res.status(200).json({ visitors });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRecentVisitors,
};
