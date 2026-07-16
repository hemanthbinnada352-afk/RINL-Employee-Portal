const HRApplication = require('../models/HRApplication');
const Employee = require('../models/Employee');

exports.createHRApplication = async (req, res) => {
  const { type, description } = req.body;
  if (!type) {
    return res.status(400).json({ message: 'Application type is required.' });
  }

  const application = await HRApplication.create({
    employee: req.employee._id,
    type,
    description,
    document: req.file ? `/uploads/${req.file.filename}` : undefined,
  });

  res.status(201).json({ application });
};

exports.getMyApplications = async (req, res) => {
  const applications = await HRApplication.find({ employee: req.employee._id }).sort({ createdAt: -1 });
  res.json({ applications });
};

exports.getAllApplications = async (req, res) => {
  // include the employee role so the frontend can decide who may approve
  const applications = await HRApplication.find().populate('employee', 'employeeId name department designation role');
  // Return all applications (including those submitted by HR/HR Admin)
  res.json({ applications });
};

exports.updateApplicationStatus = async (req, res) => {
  const application = await HRApplication.findById(req.params.id).populate('employee', 'role');
  if (!application) {
    return res.status(404).json({ message: 'Application not found.' });
  }

    // Determine the applicant's role robustly (populate may be missing role)
    let applicantRole = null;
    if (application.employee && application.employee.role) {
      applicantRole = application.employee.role;
    } else {
      const emp = await Employee.findById(application.employee).select('role');
      applicantRole = emp ? emp.role : null;
    }
    console.log(`updateApplicationStatus: applicantRole=${applicantRole}, approverRole=${req.employee.role}`);

    const isRequestByHR = ['hr', 'hradmin'].includes(applicantRole);
  if (isRequestByHR && req.employee.role !== 'hradmin') {
    return res.status(403).json({ message: 'Only HR Admin can approve or reject HR requests.' });
  }

  application.status = req.body.status || application.status;
  application.hrRemarks = req.body.hrRemarks || application.hrRemarks;
  await application.save();

  res.json({ application });
};

exports.getHRStats = async (req, res) => {
  const total = await HRApplication.countDocuments();
  const pending = await HRApplication.countDocuments({ status: 'Pending' });
  const approved = await HRApplication.countDocuments({ status: 'Approved' });
  const rejected = await HRApplication.countDocuments({ status: 'Rejected' });
  res.json({ total, pending, approved, rejected });
};
