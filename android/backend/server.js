const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const businessRoutes = require('./routes/businessRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Connect to MongoDB Atlas
connectDB();

// CORS (allow Live Server + local dev + deployed frontend)
const allowedOrigins = [
  'http://127.0.0.1:5500',
  'http://localhost:5500',
  // 'https://matchpoint-achrafx.vercel.app', // uncomment when deploying
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Middleware
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Matchpoint API is running' });
});

// Existing Routes
app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/bookings', bookingRoutes);

// Models for Contacts, Requests, and Deals
const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const requestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    location: { type: String, default: '' },
    description: { type: String, required: true },
    requester_name: { type: String, required: true, trim: true },
    whatsapp_number: { type: String, required: true, trim: true },
    status: { type: String, default: 'open' },
  },
  { timestamps: true }
);

const dealSchema = new mongoose.Schema(
  {
    business_name: { type: String, required: true, trim: true },
    deal_title: { type: String, required: true, trim: true },
    discount_tag: { type: String, default: 'PROMO' },
    location: { type: String, default: 'Edo State' },
    description: { type: String, required: true },
    whatsapp_number: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    status: { type: String, default: 'active' },
  },
  { timestamps: true }
);

const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);
const ServiceRequest =
  mongoose.models.ServiceRequest || mongoose.model('ServiceRequest', requestSchema);
const Deal = mongoose.models.Deal || mongoose.model('Deal', dealSchema);

// Contacts Routes
app.get('/api/contacts', async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    next(err);
  }
});

app.post('/api/contacts', async (req, res, next) => {
  try {
    const contact = await Contact.create({
      name: req.body.name || req.body.Name,
      whatsappNumber:
        req.body.whatsappNumber ||
        req.body.whatsapp_number ||
        req.body['WhatsApp Number'],
    });
    res.status(201).json(contact);
  } catch (err) {
    next(err);
  }
});

// Requests Routes
app.get('/api/requests', async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const requests = await ServiceRequest.find(filter).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    next(err);
  }
});

app.post('/api/requests', async (req, res, next) => {
  try {
    const created = await ServiceRequest.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// Deals Routes
app.get('/api/deals', async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const deals = await Deal.find(filter).sort({ createdAt: -1 });
    res.json(deals);
  } catch (err) {
    next(err);
  }
});

app.post('/api/deals', async (req, res, next) => {
  try {
    const created = await Deal.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
