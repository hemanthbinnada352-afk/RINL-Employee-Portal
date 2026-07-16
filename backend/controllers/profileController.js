const ProfileUpdateRequest = require('../models/ProfileUpdateRequest');
const Employee = require('../models/Employee');

exports.requestProfileUpdate = async (req, res) => {
  const updates = req.body;
  if (!updates || Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No profile fields submitted for update.' });
  }

  const requiredFields = ['name', 'department', 'designation', 'email'];
  const requestedFields = {};

  for (const field of requiredFields) {
    if (updates[field] !== undefined) {
      const value = `${updates[field]}`.trim();
      if (!value) {
        return res.status(400).json({ message: `${field} is required.` });
      }
      requestedFields[field] = value;
    }
  }

  if (updates.address !== undefined) {
    requestedFields.address = `${updates.address}`.trim();
  }

  if (Object.keys(requestedFields).length === 0) {
    return res.status(400).json({ message: 'No valid profile fields submitted for update.' });
  }

  const request = await ProfileUpdateRequest.create({
    employee: req.employee._id,
    requestedFields,
  });

  res.status(201).json({ request });
};

exports.getMyProfileRequests = async (req, res) => {
  const requests = await ProfileUpdateRequest.find({ employee: req.employee._id }).sort({ createdAt: -1 });
  res.json({ requests });
};

exports.getAllProfileRequests = async (req, res) => {
  // include the employee role so the frontend can decide who may approve
  const requests = await ProfileUpdateRequest.find().populate('employee', 'employeeId name email department designation role');
  // Return all profile requests (including those submitted by HR/HR Admin)
  res.json({ requests });
};

exports.updateProfileRequestStatus = async (req, res) => {
  const request = await ProfileUpdateRequest.findById(req.params.id).populate('employee', 'role');
  if (!request) {
    return res.status(404).json({ message: 'Profile update request not found.' });
  }

  // Resolve requester's role reliably
  let requesterRole = null;
  if (request.employee && request.employee.role) {
    requesterRole = request.employee.role;
  } else {
    const emp = await Employee.findById(request.employee).select('role');
    requesterRole = emp ? emp.role : null;
  }
  console.log(`updateProfileRequestStatus: requesterRole=${requesterRole}, approverRole=${req.employee.role}`);

  const isRequestByHR = ['hr', 'hradmin'].includes(requesterRole);
  if (isRequestByHR && req.employee.role !== 'hradmin') {
    return res.status(403).json({ message: 'Only HR Admin can approve or reject HR profile requests.' });
  }

  request.status = req.body.status || request.status;
  request.hrRemarks = req.body.hrRemarks || request.hrRemarks;

  if (req.body.status === 'Approved') {
    const employee = await Employee.findById(request.employee);
    if (employee) {
      Object.entries(request.requestedFields).forEach(([key, value]) => {
        if (value !== undefined && value !== null && `${value}`.trim() !== '') {
          employee[key] = value;
        }
      });
      try {
        await employee.save();
      } catch (error) {
        return res.status(400).json({ message: error.message });
      }
    }
  }

  await request.save();
  res.json({ request });
};
