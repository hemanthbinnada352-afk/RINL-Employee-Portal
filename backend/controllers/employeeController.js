const bcrypt = require('bcryptjs');
const Employee = require('../models/Employee');
const HRApplication = require('../models/HRApplication');
const LeaveRequest = require('../models/LeaveRequest');
const Relative = require('../models/Relative');

exports.getDashboardData = async (req, res) => {
  const employee = req.employee;
  const applicationsCount = await HRApplication.countDocuments({ employee: employee._id });
  const leaveCount = await LeaveRequest.countDocuments({ employee: employee._id });
  const relativesCount = await Relative.countDocuments({ employee: employee._id });

  res.json({
    employee,
    stats: {
      applications: applicationsCount,
      leaves: leaveCount,
      relatives: relativesCount,
    },
  });
};

exports.getProfile = async (req, res) => {
  res.json({ employee: req.employee });
};

exports.createEmployee = async (req, res) => {
  const { employeeId, name, department, designation, email, password, role } = req.body;

  if (!employeeId || !name || !department || !designation || !email || !password) {
    return res.status(400).json({ message: 'employeeId, name, department, designation, email, and password are required.' });
  }

  if (role && !['employee', 'hr'].includes(role)) {
    return res.status(400).json({ message: 'Role must be either employee or hr.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const employee = await Employee.create({
      employeeId,
      name,
      department,
      designation,
      email,
      password: hashedPassword,
      role: role || 'employee',
    });

    const { password: _, ...safeEmployee } = employee.toObject();
    res.status(201).json({ employee: safeEmployee });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Employee ID or email already exists.' });
    }
    res.status(500).json({ message: error.message });
  }
};

exports.getAllEmployees = async (req, res) => {
  const employees = await Employee.find().select('-password').sort({ employeeId: 1 });
  res.json({ employees });
};

exports.getAllEmployeesAdmin = async (req, res) => {
  // Return all employee fields including password hashes — restricted to hradmin routes
  const employees = await Employee.find().sort({ employeeId: 1 });
  res.json({ employees });
};
