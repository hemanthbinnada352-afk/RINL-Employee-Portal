const LeaveRequest = require('../models/LeaveRequest');
const Employee = require('../models/Employee');

exports.createLeaveRequest = async (req, res) => {
  const { leaveType, fromDate, toDate, reason } = req.body;
  if (!leaveType || !fromDate || !toDate || !reason) {
    return res.status(400).json({ message: 'Leave type, from date, to date and reason are required.' });
  }

  const leave = await LeaveRequest.create({
    employee: req.employee._id,
    leaveType,
    fromDate,
    toDate,
    reason,
  });

  res.status(201).json({ leave });
};

exports.getLeaveHistory = async (req, res) => {
  const leaves = await LeaveRequest.find({ employee: req.employee._id }).sort({ createdAt: -1 });
  res.json({ leaves });
};

exports.getAllLeaveRequests = async (req, res) => {
  // include the employee role so the frontend can decide who may approve
  const leaves = await LeaveRequest.find()
    .populate('employee', 'employeeId name department designation role')
    .sort({ createdAt: -1 });
  // Return all leave requests (including those submitted by HR/HR Admin)
  res.json({ leaves });
};

exports.getLeaveStats = async (req, res) => {
  const total = await LeaveRequest.countDocuments();
  const pending = await LeaveRequest.countDocuments({ status: 'Pending' });
  const approved = await LeaveRequest.countDocuments({ status: 'Approved' });
  const rejected = await LeaveRequest.countDocuments({ status: 'Rejected' });
  res.json({ total, pending, approved, rejected });
};

exports.updateLeaveStatus = async (req, res) => {
  const leave = await LeaveRequest.findById(req.params.id).populate('employee', 'role');
  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found.' });
  }

  // Resolve requester's role reliably
  let requesterRole = null;
  if (leave.employee && leave.employee.role) {
    requesterRole = leave.employee.role;
  } else {
    const emp = await Employee.findById(leave.employee).select('role');
    requesterRole = emp ? emp.role : null;
  }
  console.log(`updateLeaveStatus: requesterRole=${requesterRole}, approverRole=${req.employee.role}`);

  const isLeaveRequestedByHR = ['hr', 'hradmin'].includes(requesterRole);
  if (isLeaveRequestedByHR && req.employee.role !== 'hradmin') {
    return res.status(403).json({ message: 'Only HR Admin can approve or reject HR leave requests.' });
  }

  leave.status = req.body.status || leave.status;
  await leave.save();

  res.json({ leave });
};
