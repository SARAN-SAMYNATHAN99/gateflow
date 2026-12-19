const crypto = require('crypto');
const mongoose = require('mongoose');
const Visitor = require('../models/Visitor');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const generateVisitorId = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `GF-${yyyy}${mm}${dd}-${suffix}`;
};

const findVisitorByParam = async (idParam) => {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const byObjectId = await Visitor.findById(idParam).populate('registeredBy', 'name email');
    if (byObjectId) return byObjectId;
  }
  return Visitor.findOne({ visitorId: String(idParam).trim().toUpperCase() }).populate(
    'registeredBy',
    'name email'
  );
};

const registerVisitor = async (req, res, next) => {
  try {
    const { fullName, phone, email, company, personToMeet, department, purpose } = req.body;

    const missingFields = [];
    if (!fullName || !String(fullName).trim()) missingFields.push('Full name');
    if (!phone || !String(phone).trim()) missingFields.push('Phone number');
    if (!email || !String(email).trim()) missingFields.push('Email');
    if (!personToMeet || !String(personToMeet).trim()) missingFields.push('Person to meet');
    if (!department || !String(department).trim()) missingFields.push('Department');
    if (!purpose || !String(purpose).trim()) missingFields.push('Purpose of visit');

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Please provide required fields: ${missingFields.join(', ')}.`,
      });
    }

    let createdVisitor = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        createdVisitor = await Visitor.create({
          visitorId: generateVisitorId(),
          fullName: String(fullName).trim(),
          phone: String(phone).trim(),
          email: String(email).trim().toLowerCase(),
          company: company ? String(company).trim() : '',
          personToMeet: String(personToMeet).trim(),
          department: String(department).trim(),
          purpose: String(purpose).trim(),
          status: 'REGISTERED',
          registeredBy: req.user._id,
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern && err.keyPattern.visitorId && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    await createdVisitor.populate('registeredBy', 'name email');

    res.status(201).json({
      message: 'Visitor registered successfully.',
      visitor: createdVisitor,
    });
  } catch (error) {
    next(error);
  }
};

const getVisitors = async (req, res, next) => {
  try {
    const { search, status, date } = req.query;
    const query = {};

    if (search && String(search).trim()) {
      const safeRegex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ fullName: safeRegex }, { visitorId: safeRegex }];
    }

    if (status && status !== 'ALL') {
      const allowedStatuses = ['REGISTERED', 'CHECKED_IN', 'CHECKED_OUT'];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status filter.' });
      }
      query.status = status;
    }

    if (date && String(date).trim()) {
      const parts = String(date).trim().split('-').map(Number);
      if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
        return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
      }
      const [year, month, day] = parts;
      const start = new Date(year, month - 1, day, 0, 0, 0, 0);
      const end = new Date(year, month - 1, day, 23, 59, 59, 999);
      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({ message: 'Invalid date value.' });
      }
      query.createdAt = { $gte: start, $lte: end };
    }

    const visitors = await Visitor.find(query)
      .sort({ createdAt: -1 })
      .populate('registeredBy', 'name email');

    res.status(200).json({
      visitors,
      count: visitors.length,
    });
  } catch (error) {
    next(error);
  }
};

const getVisitorById = async (req, res, next) => {
  try {
    const visitor = await findVisitorByParam(req.params.id);
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found.' });
    }
    res.status(200).json({ visitor });
  } catch (error) {
    next(error);
  }
};

const checkInVisitor = async (req, res, next) => {
  try {
    const visitor = await findVisitorByParam(req.params.id);
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found.' });
    }

    if (visitor.status === 'CHECKED_IN') {
      return res.status(400).json({ message: 'Visitor is already checked in.' });
    }

    if (visitor.status === 'CHECKED_OUT') {
      return res.status(400).json({
        message: 'Visitor has already checked out and cannot be checked in again.',
      });
    }

    visitor.status = 'CHECKED_IN';
    visitor.checkInTime = new Date();
    await visitor.save();
    await visitor.populate('registeredBy', 'name email');

    res.status(200).json({
      message: 'Visitor checked in successfully.',
      visitor,
    });
  } catch (error) {
    next(error);
  }
};

const checkOutVisitor = async (req, res, next) => {
  try {
    const visitor = await findVisitorByParam(req.params.id);
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found.' });
    }

    if (visitor.status === 'REGISTERED') {
      return res.status(400).json({
        message: 'Visitor must be checked in before checking out.',
      });
    }

    if (visitor.status === 'CHECKED_OUT') {
      return res.status(400).json({ message: 'Visitor has already checked out.' });
    }

    visitor.status = 'CHECKED_OUT';
    visitor.checkOutTime = new Date();
    await visitor.save();
    await visitor.populate('registeredBy', 'name email');

    res.status(200).json({
      message: 'Visitor checked out successfully.',
      visitor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerVisitor,
  getVisitors,
  getVisitorById,
  checkInVisitor,
  checkOutVisitor,
};
