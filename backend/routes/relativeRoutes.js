const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { getRelatives, createRelative, updateRelative } = require('../controllers/relativeController');

router.get('/', protect, getRelatives);
router.post('/', protect, upload.single('proofDocument'), createRelative);
router.put('/:id', protect, upload.single('proofDocument'), updateRelative);

module.exports = router;
