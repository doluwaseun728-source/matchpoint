const express = require('express');
const {
  listBusinesses,
  getBusiness,
  createBusiness,
} = require('../controllers/businessController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', listBusinesses);
router.get('/:id', getBusiness);
router.post('/', protect, createBusiness);

module.exports = router;
