const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const dotenv = require('dotenv');

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'defaultsecret';
const JWT_EXPIRES = '8h';

const generateToken = (employee) => {
  return jwt.sign({ id: employee._id, role: employee.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES,
  });
};

exports.login = async (req, res) => {
  const { employeeId, password } = req.body;

  if (!employeeId || !password) {
    return res.status(400).json({ message: 'Employee ID and password are required.' });
  }

  const employee = await Employee.findOne({ employeeId });
  if (!employee) {
    return res.status(401).json({ message: 'Invalid login credentials.' });
  }

  const validPassword = await bcrypt.compare(password, employee.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid login credentials.' });
  }

  const token = generateToken(employee);
  res.json({ token, employee: { id: employee._id, employeeId: employee.employeeId, name: employee.name, department: employee.department, designation: employee.designation, role: employee.role } });
};

exports.getCurrentEmployee = async (req, res) => {
  if (!req.employee) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  res.json({ employee: req.employee });
};
