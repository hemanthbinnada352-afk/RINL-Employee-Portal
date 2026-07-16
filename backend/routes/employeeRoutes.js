const express = require('express');
const router = express.Router();
const { protect, hrOnly, hrAdminOnly } = require('../middleware/authMiddleware');
const { getDashboardData, getProfile, createEmployee, getAllEmployees, getAllEmployeesAdmin } = require('../controllers/employeeController');

router.get('/me', protect, getProfile);
router.get('/dashboard', protect, getDashboardData);
router.get('/', protect, hrOnly, getAllEmployees);
router.get('/all', protect, hrAdminOnly, getAllEmployeesAdmin);
router.post('/', protect, hrAdminOnly, createEmployee);

module.exports = router;
