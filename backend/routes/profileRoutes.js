const express = require('express');
const router = express.Router();
const { protect, hrOnly } = require('../middleware/authMiddleware');
const { requestProfileUpdate, getMyProfileRequests, getAllProfileRequests, updateProfileRequestStatus } = require('../controllers/profileController');

router.post('/', protect, requestProfileUpdate);
router.get('/', protect, getMyProfileRequests);
router.get('/approval/panel', protect, hrOnly, getAllProfileRequests);
router.put('/:id/status', protect, hrOnly, updateProfileRequestStatus);

module.exports = router;
