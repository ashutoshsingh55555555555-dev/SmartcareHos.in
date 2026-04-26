require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Hospital = require('./models/Hospital');
const Doctor = require('./models/Doctor');

async function seed(){
  await connectDB(process.env.MONGO_URI);
  await User.deleteMany();
  await Hospital.deleteMany();
  await Doctor.deleteMany();

  const user = new User({ name: 'Test User', email: 'test@hms.com', passwordHash: '$2a$10$z8u...', role: 'patient' });
  // For a proper password, register via API; this is placeholder.

  const hosp = new Hospital({ name: 'City Hospital', address: 'MG Road, Lucknow', phone: '9123456789', approved: true });
  await hosp.save();

  const doc = new Doctor({ name: 'Dr. Sharma', specialization: 'Cardiology', fee: 500, hospital: hosp._id });
  await doc.save();

  console.log('Seeded: hospital + doctor');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
  