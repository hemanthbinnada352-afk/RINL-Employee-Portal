const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const dotenv = require('dotenv');

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'defaultsecret';

const protect = async (req, res, next) => {
  let token = req.headers.authorization;
  if (token && token.startsWith('Bearer ')) {
    token = token.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'No token provided, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.employee = await Employee.findById(decoded.id).select('-password');

    if (!req.employee) {
      return res.status(401).json({ message: 'Employee not found' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

const hrOnly = (req, res, next) => {
  if (req.employee.role !== 'hr' && req.employee.role !== 'hradmin') {
    return res.status(403).json({ message: 'HR access only' });
  }
  next();
};

const hrAdminOnly = (req, res, next) => {
  if (req.employee.role !== 'hradmin') {
    return res.status(403).json({ message: 'HR Admin access only' });
  }
  next();
};

module.exports = { protect, hrOnly, hrAdminOnly };
