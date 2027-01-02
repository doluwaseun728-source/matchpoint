const Booking = require('../models/Booking');
const Business = require('../models/Business');

const createBooking = async (req, res, next) => {
  try {
    const { businessId, scheduledFor, notes } = req.body;

    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      business: businessId,
      scheduledFor,
      notes,
    });

    res.status(201).json({ booking });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('business', 'name category location')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed to update this booking' });
    }

    booking.status = status;
    await booking.save();
    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getMyBookings, updateBookingStatus };
