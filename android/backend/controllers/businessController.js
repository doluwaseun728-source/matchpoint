const Business = require('../models/Business');

const listBusinesses = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;

    const businesses = await Business.find(filter).sort({ createdAt: -1 });
    res.json({ businesses });
  } catch (error) {
    next(error);
  }
};

const getBusiness = async (req, res, next) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }
    res.json({ business });
  } catch (error) {
    next(error);
  }
};

const createBusiness = async (req, res, next) => {
  try {
    const { name, category, description, location, priceRange } = req.body;
    const business = await Business.create({
      owner: req.user._id,
      name,
      category,
      description,
      location,
      priceRange,
    });
    res.status(201).json({ business });
  } catch (error) {
    next(error);
  }
};

module.exports = { listBusinesses, getBusiness, createBusiness };
