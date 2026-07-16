const express = require('express');
const router = express.Router();
const { protect, hrOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { createHRApplication, getMyApplications, getAllApplications, updateApplicationStatus, getHRStats } = require('../controllers/hrController');

router.post('/', protect, upload.single('document'), createHRApplication);
router.get('/', protect, getMyApplications);
router.put('/:id/status', protect, hrOnly, updateApplicationStatus);
router.get('/approval/panel', protect, hrOnly, getAllApplications);
router.get('/stats', protect, hrOnly, getHRStats);

module.exports = router;
