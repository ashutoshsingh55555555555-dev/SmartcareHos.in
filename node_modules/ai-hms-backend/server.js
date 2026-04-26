require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const dbMemory = require('./db-memory');

// Make in-memory db global so routes can access it
global.db = dbMemory.db;
global.generateId = dbMemory.generateId;

// Import Routes
const authRoutes = require('./routes/auth');
const hospitalRoutes = require('./routes/hospitals');
let doctorRoutes;
try {
  doctorRoutes = require('./routes/Doctor');
} catch (e) {
  // Fallback for different filename/casing
  try {
    doctorRoutes = require('./routes/doctors');
  } catch (e2) {
    throw e;
  }
}
const appointmentRoutes = require('./routes/appointments');
const bloodRoutes = require('./routes/blood');
const jobRoutes = require('./routes/jobs');
const pathologyRoutes = require('./routes/pathology');
const reviewRoutes = require('./routes/reviews');
const aiRoutes = require('./routes/ai');
const recordsRoutes = require('./routes/records');
const billingRoutes = require('./routes/billing');
const emergencyRoutes = require('./routes/emergency');
const telemedicineRoutes = require('./routes/telemedicine');
const patientRoutes = require('./routes/patient');
const hospitalManagementRoutes = require('./routes/hospital');
const analyticsRoutes = require('./routes/analytics');
const mobileRoutes = require('./routes/mobile');
const networkRoutes = require('./routes/network');

// Middleware
const errorHandler = require('./middleware/errorhandler');

const app = express();
app.use(cors());
app.use(express.json());

// Connect Database
connectDB(process.env.MONGO_URI);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/doctors', doctorRoutes);               // ✅ Updated route
app.use('/api/appointments', appointmentRoutes);
app.use('/api/blood', bloodRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/pathology', pathologyRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/telemedicine', telemedicineRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/hospital', hospitalManagementRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/mobile', mobileRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/network', networkRoutes);

// Root route
app.get('/', (req, res) => {
  console.log('GET / - API information requested');
  res.json({
    message: 'SmartCare Hospital Management System API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      hospitals: '/api/hospitals',
      doctors: '/api/doctors',
      appointments: '/api/appointments',
      blood: '/api/blood',
      jobs: '/api/jobs',
      pathology: '/api/pathology',
      reviews: '/api/reviews',
      ai: '/api/ai',
      health: '/api/health'
    }
  });
});

// Health Check
app.get('/api/health', (req, res) => {
  console.log('GET /api/health - Health check requested');
  const dbConnected = mongoose.connection.readyState === 1;
  const healthData = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    server: {
      platform: process.platform,
      nodeVersion: process.version,
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      },
      pid: process.pid
    },
    database: {
      type: dbConnected ? 'MongoDB' : 'in-memory',
      status: dbConnected ? 'connected' : 'disconnected',
      collections: {
        hospitals: global.db.hospitals?.length || 0,
        doctors: global.db.doctors?.length || 0,
        users: global.db.users?.length || 0,
        appointments: global.db.appointments?.length || 0,
        bloodRequests: global.db.bloodRequests?.length || 0,
        jobs: global.db.jobs?.length || 0,
        reviews: global.db.reviews?.length || 0,
        labTests: global.db.labTests?.length || 0,
        prescriptions: global.db.prescriptions?.length || 0,
        invoices: global.db.invoices?.length || 0,
        alerts: global.db.alerts?.length || 0,
        emergencyContacts: global.db.emergencyContacts?.length || 0,
        telemedicineAppointments: global.db.telemedicineAppointments?.length || 0,
        telemedicineRecords: global.db.telemedicineRecords?.length || 0,
        wards: global.db.wards?.length || 0,
        beds: global.db.beds?.length || 0,
        staffSchedules: global.db.staffSchedules?.length || 0,
        dischargeRecords: global.db.dischargeRecords?.length || 0,
        notifications: global.db.notifications?.length || 0,
        healthLogs: global.db.healthLogs?.length || 0,
        aiAssessments: global.db.aiAssessments?.length || 0,
        aiDiagnoses: global.db.aiDiagnoses?.length || 0,
        aiTreatmentPlans: global.db.aiTreatmentPlans?.length || 0,
        patientTransfers: global.db.patientTransfers?.length || 0,
        emergencyAllocations: global.db.emergencyAllocations?.length || 0,
        networkBroadcasts: global.db.networkBroadcasts?.length || 0,
        hospitalNotifications: global.db.hospitalNotifications?.length || 0
      }
    },
    endpoints: {
      total: 94,
      list: [
        'GET /',
        'GET /api/health',
        'GET /api/auth',
        'POST /api/auth/register',
        'POST /api/auth/login',
        'GET|POST /api/hospitals',
        'GET|POST /api/doctors',
        'GET|POST /api/appointments',
        'GET|POST /api/blood',
        'GET|POST /api/jobs',
        'GET /api/pathology/tests',
        'GET /api/pathology/test/:id',
        'POST /api/pathology/book',
        'GET|POST /api/reviews',
        'GET /api/records/:patientId',
        'POST /api/records/prescription',
        'GET /api/records/prescriptions/:patientId',
        'POST /api/billing/invoice/appointment/:id',
        'GET /api/billing/invoices/:patientId',
        'POST /api/billing/invoice/:id/pay',
        'GET /api/billing/invoice/:id',
        'POST /api/emergency/alert',
        'GET /api/emergency/alerts/active',
        'PUT /api/emergency/alert/:id',
        'GET /api/emergency/contacts/:patientId',
        'POST /api/emergency/contact',
        'GET /api/emergency/alerts/history',
        'POST /api/telemedicine/appointment',
        'GET /api/telemedicine/appointments/patient/:id',
        'GET /api/telemedicine/appointments/doctor/:id',
        'PUT /api/telemedicine/appointment/:id',
        'GET /api/telemedicine/records/:id',
        'GET /api/telemedicine/availability/:doctorId/:date',
        'GET /api/patient/dashboard/:id',
        'POST /api/patient/appointment/book',
        'GET /api/patient/doctors/:id/availability/:date',
        'GET /api/patient/records/:id',
        'GET /api/patient/billing/:id',
        'GET /api/patient/appointments/:id',
        'PUT /api/patient/profile/:id',
        'PUT /api/patient/appointment/cancel/:id',
        'GET /api/patient/doctors',
        'GET /api/hospital/wards/:id',
        'POST /api/hospital/ward',
        'GET /api/hospital/beds/:id',
        'POST /api/hospital/beds',
        'POST /api/hospital/bed/allocate',
        'POST /api/hospital/bed/discharge/:id',
        'GET /api/hospital/staff/schedule/:id',
        'POST /api/hospital/staff/schedule',
        'GET /api/hospital/occupancy/:id',
        'GET /api/hospital/discharges/:id',
        'GET /api/analytics/dashboard',
        'GET /api/analytics/reports/monthly/:year/:month',
        'GET /api/analytics/doctors/performance',
        'GET /api/analytics/patients/demographics',
        'GET /api/analytics/hospitals/performance',
        'GET /api/mobile/dashboard/:id',
        'POST /api/mobile/appointment/quick-book',
        'POST /api/mobile/telemedicine/quick-book',
        'POST /api/mobile/health/log',
        'GET /api/mobile/health/logs/:id',
        'GET /api/mobile/notifications/:id',
        'PUT /api/mobile/notification/read/:id',
        'POST /api/mobile/sync',
        'POST /api/mobile/emergency/sos',
        'POST /api/ai/health/risk-assessment',
        'POST /api/ai/appointments/optimize',
        'POST /api/ai/diagnosis/suggest',
        'GET /api/ai/predictive/outcomes/:id',
        'POST /api/ai/treatment/optimize',
        'GET /api/ai/hospital/resources/optimize',
        'POST /api/ai/emergency/optimize',
        'GET /api/ai/analytics/insights',
        'GET /api/network/hospitals',
        'POST /api/network/transfer/patient',
        'PUT /api/network/transfer/:id/status',
        'GET /api/network/transfers/:id',
        'GET /api/network/resources/shared',
        'GET /api/network/analytics/overview',
        'POST /api/network/emergency/allocate',
        'POST /api/network/communication/broadcast',
        'GET /api/network/communication/broadcasts/:id',
        'POST /api/ai'
      ]
    }
  };
  res.json(healthData);
});

// Error Handler (must be last)
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
