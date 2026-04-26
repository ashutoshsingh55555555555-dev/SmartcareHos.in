// In-memory database mock for development/demo
const db = {
  appointments: [
    {
      _id: '1',
      patient: '1', // Ramesh Kumar
      doctor: '1',  // Dr. Sharma
      hospital: '1', // City Hospital
      date: new Date('2026-04-25'),
      timeSlot: '10:00 AM',
      type: 'Diabetes Consultation',
      fee: 500,
      status: 'confirmed',
      createdAt: new Date()
    },
    {
      _id: '2',
      patient: '2', // Priya Sharma
      doctor: '3',  // Dr. Singh
      hospital: '2', // Apollo Hospital
      date: new Date('2026-04-26'),
      timeSlot: '2:00 PM',
      type: 'Pregnancy Check-up',
      fee: 600,
      status: 'confirmed',
      createdAt: new Date()
    }
  ],
  prescriptions: [
    {
      _id: '101',
      patientId: '1',
      doctorId: '1',
      medications: ['Metformin 500mg', 'Glucose monitoring strips'],
      instructions: 'Take Metformin twice daily with meals. Monitor blood sugar levels.',
      followUpDate: new Date('2026-05-25'),
      prescribedDate: new Date(),
      status: 'active'
    }
  ],
  users: [
    { _id: '1', name: 'Ramesh Kumar', age: 45, condition: 'Diabetes', role: 'patient', email: 'ramesh.kumar@email.com', phone: '9876543210' },
    { _id: '2', name: 'Priya Sharma', age: 29, condition: 'Pregnancy check-up', role: 'patient', email: 'priya.sharma@email.com', phone: '9123456789' }
  ],
  doctors: [
    { _id: '1', name: 'Dr. Sharma', specialization: 'Cardiology', fee: 500, hospital: '1' },
    { _id: '2', name: 'Dr. Patel', specialization: 'Orthopedics', fee: 400, hospital: '1' },
    { _id: '3', name: 'Dr. Singh', specialization: 'Neurology', fee: 600, hospital: '2' }
  ],
  hospitals: [
    { _id: '1', name: 'City Hospital', address: 'MG Road, Lucknow', phone: '9123456789', approved: true },
    { _id: '2', name: 'Apollo Hospital', address: 'Delhi Road, Lucknow', phone: '9876543210', approved: true }
  ],
  reviews: [],
  bloodRequests: [],
  jobs: [
    { _id: '1', title: 'Nurse Position', description: 'Looking for experienced nurses', hospital: '1' },
    { _id: '2', title: 'Doctor Position', description: 'Cardiology specialist needed', hospital: '1' }
  ],
  labTests: [
    { _id: '1', name: 'Blood Test', category: 'Hematology', price: 300, turnaroundTime: '1 day', lab: '1' },
    { _id: '2', name: 'COVID-19 RT-PCR', category: 'Virology', price: 500, turnaroundTime: '24 hours', lab: '1' },
    { _id: '3', name: 'Thyroid Profile', category: 'Biochemistry', price: 800, turnaroundTime: '2 days', lab: '2' },
    { _id: '4', name: 'Full Body Checkup', category: 'General', price: 2500, turnaroundTime: '3 days', lab: '1' },
    { _id: '5', name: 'Lipid Profile', category: 'Biochemistry', price: 600, turnaroundTime: '1 day', lab: '2' },
    { _id: '6', name: 'Liver Function Test', category: 'Biochemistry', price: 700, turnaroundTime: '1 day', lab: '1' }
  ],
  testBookings: [],
  labs: [
    { _id: '1', name: 'City Lab Center', address: 'MG Road, Lucknow', phone: '9123456789', email: 'contact@citylab.com' },
    { _id: '2', name: 'Apollo Diagnostics', address: 'Delhi Road, Lucknow', phone: '9876543210', email: 'info@apollolab.com' }
  ]
};

let idCounter = { appointments: 100, users: 100, reviews: 100, bloodRequests: 100 };

function generateId(type) {
  idCounter[type] = (idCounter[type] || 100) + 1;
  return String(idCounter[type]);
}

module.exports = {
  db,
  generateId,
  connectDB: async (uri) => {
    console.log('Using in-memory database (demo mode)');
    return Promise.resolve();
  }
};
