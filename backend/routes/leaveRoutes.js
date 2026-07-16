const express = require('express');
const router = express.Router();
const { protect, hrOnly } = require('../middleware/authMiddleware');
const { createLeaveRequest, getLeaveHistory, getAllLeaveRequests, getLeaveStats, updateLeaveStatus } = require('../controllers/leaveController');

router.post('/', protect, createLeaveRequest);
router.get('/', protect, getLeaveHistory);
router.put('/:id/status', protect, hrOnly, updateLeaveStatus);
router.get('/approval/panel', protect, hrOnly, getAllLeaveRequests);
router.get('/stats', protect, hrOnly, getLeaveStats);

module.exports = router;
