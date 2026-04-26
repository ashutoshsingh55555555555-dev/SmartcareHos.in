const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Generate invoice for appointment
router.post('/invoice/appointment/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const appointment = global.db.appointments.find(a => a._id === appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const patient = global.db.users.find(u => u._id === appointment.patient);
    const doctor = global.db.doctors.find(d => d._id === appointment.doctor);
    const hospital = global.db.hospitals.find(h => h._id === appointment.hospital);

    // Calculate invoice
    const subtotal = appointment.fee;
    const taxRate = 0.18; // 18% GST
    const tax = Math.round(subtotal * taxRate);
    const total = subtotal + tax;

    const invoice = {
      _id: global.generateId('invoices'),
      appointmentId,
      patientId: appointment.patient,
      patientName: patient?.name || 'Unknown',
      doctorId: appointment.doctor,
      doctorName: doctor?.name || 'Unknown',
      hospitalId: appointment.hospital,
      hospitalName: hospital?.name || 'Unknown',
      appointmentType: appointment.type,
      appointmentDate: appointment.date,
      items: [
        {
          description: `${appointment.type} with ${doctor?.name}`,
          quantity: 1,
          rate: appointment.fee,
          amount: appointment.fee
        }
      ],
      subtotal,
      tax,
      taxRate,
      total,
      status: 'unpaid',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      createdAt: new Date()
    };

    // Add to database
    if (!global.db.invoices) global.db.invoices = [];
    global.db.invoices.push(invoice);

    console.log(`POST /api/billing/invoice/appointment/${appointmentId} - Invoice generated for patient ${appointment.patient}`);
    res.json({ message: 'Invoice generated successfully', invoice });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient's invoices
router.get('/invoices/:patientId', async (req, res) => {
  try {
    console.log(`GET /api/billing/invoices/${req.params.patientId} - Fetching patient invoices`);
    const invoices = global.db.invoices?.filter(inv => inv.patientId === req.params.patientId) || [];

    const summary = {
      patientId: req.params.patientId,
      totalInvoices: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.total, 0),
      paidAmount: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0),
      pendingAmount: invoices.filter(inv => inv.status === 'unpaid').reduce((sum, inv) => sum + inv.total, 0),
      invoices: invoices.map(inv => ({
        id: inv._id,
        appointmentType: inv.appointmentType,
        doctorName: inv.doctorName,
        hospitalName: inv.hospitalName,
        total: inv.total,
        status: inv.status,
        dueDate: inv.dueDate,
        createdAt: inv.createdAt
      }))
    };

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark invoice as paid
router.post('/invoice/:invoiceId/pay', async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { paymentMethod } = req.body;

    const invoice = global.db.invoices?.find(inv => inv._id === invoiceId);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({ message: 'Invoice already paid' });
    }

    invoice.status = 'paid';
    invoice.paidAt = new Date();
    invoice.paymentMethod = paymentMethod || 'cash';

    console.log(`POST /api/billing/invoice/${invoiceId}/pay - Invoice marked as paid`);
    res.json({ message: 'Payment processed successfully', invoice });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get invoice details
router.get('/invoice/:invoiceId', async (req, res) => {
  try {
    const invoice = global.db.invoices?.find(inv => inv._id === req.params.invoiceId);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    console.log(`GET /api/billing/invoice/${req.params.invoiceId} - Fetching invoice details`);
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DEBUG: View all invoices
router.get('/debug/invoices', (req, res) => {
  res.json({
    total: global.db.invoices?.length || 0,
    invoices: global.db.invoices || []
  });
});

module.exports = router;