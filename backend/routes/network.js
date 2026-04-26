const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all hospitals in the network
router.get('/hospitals', async (req, res) => {
  try {
    console.log('GET /api/network/hospitals - Fetching all hospitals in network');

    const hospitals = global.db.hospitals || [];
    const networkStats = {
      totalHospitals: hospitals.length,
      totalBeds: hospitals.reduce((sum, h) => sum + (h.totalBeds || 0), 0),
      totalDoctors: hospitals.reduce((sum, h) => sum + (h.totalDoctors || 0), 0),
      specialties: [...new Set(hospitals.flatMap(h => h.specialties || []))],
      locations: hospitals.map(h => ({ id: h._id, name: h.name, location: h.location, coordinates: h.coordinates }))
    };

    res.json({
      hospitals: hospitals.map(h => ({
        id: h._id,
        name: h.name,
        location: h.location,
        type: h.type,
        totalBeds: h.totalBeds,
        totalDoctors: h.totalDoctors,
        specialties: h.specialties || [],
        emergencyServices: h.emergencyServices,
        contact: h.contact,
        status: h.status || 'active'
      })),
      networkStats
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Inter-hospital patient transfer
router.post('/transfer/patient', async (req, res) => {
  try {
    const { patientId, fromHospitalId, toHospitalId, reason, urgency, medicalRecords, requiredSpecialty } = req.body;

    if (!patientId || !fromHospitalId || !toHospitalId) {
      return res.status(400).json({ message: 'Patient ID, from hospital ID, and to hospital ID are required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    const fromHospital = global.db.hospitals.find(h => h._id === fromHospitalId);
    const toHospital = global.db.hospitals.find(h => h._id === toHospitalId);

    if (!patient || !fromHospital || !toHospital) {
      return res.status(404).json({ message: 'Patient or hospital not found' });
    }

    // Check if destination hospital has required specialty
    if (requiredSpecialty && !toHospital.specialties?.includes(requiredSpecialty)) {
      return res.status(409).json({ message: `Destination hospital does not have ${requiredSpecialty} specialty` });
    }

    // Check bed availability at destination
    const availableBeds = global.db.beds?.filter(b => b.hospitalId === toHospitalId && b.status === 'available') || [];
    if (availableBeds.length === 0) {
      return res.status(409).json({ message: 'No available beds at destination hospital' });
    }

    // Create transfer request
    const transfer = {
      _id: global.generateId('transfer'),
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      fromHospitalId,
      fromHospitalName: fromHospital.name,
      toHospitalId,
      toHospitalName: toHospital.name,
      reason: reason || '',
      urgency: urgency || 'normal',
      requiredSpecialty,
      medicalRecords: medicalRecords || {},
      status: 'pending',
      requestedAt: new Date(),
      approvedAt: null,
      completedAt: null,
      ambulanceRequired: urgency === 'critical',
      assignedAmbulance: null,
      estimatedArrival: null,
      notes: []
    };

    // Add to database
    if (!global.db.patientTransfers) global.db.patientTransfers = [];
    global.db.patientTransfers.push(transfer);

    // Create alert for destination hospital
    const alert = {
      _id: global.generateId('alert'),
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      alertType: 'transfer_request',
      severity: urgency === 'critical' ? 'critical' : 'high',
      message: `Patient transfer request from ${fromHospital.name} to ${toHospital.name}: ${reason}`,
      location: `${fromHospital.location} → ${toHospital.location}`,
      vitals: medicalRecords?.vitals || {},
      status: 'active',
      assignedTo: null,
      responseTime: null,
      resolvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      transferId: transfer._id
    };

    if (!global.db.alerts) global.db.alerts = [];
    global.db.alerts.push(alert);

    console.log(`POST /api/network/transfer/patient - Patient transfer requested: ${patient.name} from ${fromHospital.name} to ${toHospital.name}`);
    res.json({
      message: 'Patient transfer request created successfully',
      transfer: {
        id: transfer._id,
        status: transfer.status,
        urgency: transfer.urgency,
        estimatedArrival: transfer.estimatedArrival
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve/reject transfer request
router.put('/transfer/:transferId/status', async (req, res) => {
  try {
    const { transferId } = req.params;
    const { status, notes, assignedAmbulance, estimatedArrival } = req.body;

    const transfer = global.db.patientTransfers?.find(t => t._id === transferId);
    if (!transfer) {
      return res.status(404).json({ message: 'Transfer request not found' });
    }

    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be approved, rejected, or completed' });
    }

    transfer.status = status;
    transfer.updatedAt = new Date();

    if (status === 'approved') {
      transfer.approvedAt = new Date();
      transfer.assignedAmbulance = assignedAmbulance;
      transfer.estimatedArrival = estimatedArrival;
    } else if (status === 'completed') {
      transfer.completedAt = new Date();
    }

    if (notes) {
      transfer.notes.push({
        note: notes,
        timestamp: new Date(),
        type: status
      });
    }

    // Update related alert
    const alert = global.db.alerts?.find(a => a.transferId === transferId);
    if (alert) {
      alert.status = status === 'approved' ? 'active' : 'resolved';
      alert.updatedAt = new Date();
    }

    console.log(`PUT /api/network/transfer/${transferId}/status - Transfer ${transferId} status updated to ${status}`);
    res.json({
      message: `Transfer request ${status} successfully`,
      transfer: {
        id: transfer._id,
        status: transfer.status,
        approvedAt: transfer.approvedAt,
        completedAt: transfer.completedAt
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get transfer requests for a hospital
router.get('/transfers/:hospitalId', async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { status, type } = req.query; // type: 'incoming' or 'outgoing'

    console.log(`GET /api/network/transfers/${hospitalId} - Fetching transfers for hospital`);

    let transfers = global.db.patientTransfers?.filter(t =>
      type === 'incoming' ? t.toHospitalId === hospitalId : t.fromHospitalId === hospitalId
    ) || [];

    if (status) {
      transfers = transfers.filter(t => t.status === status);
    }

    transfers = transfers.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

    res.json({
      hospitalId,
      type: type || 'all',
      total: transfers.length,
      transfers: transfers.map(t => ({
        id: t._id,
        patientName: t.patientName,
        patientPhone: t.patientPhone,
        fromHospital: t.fromHospitalName,
        toHospital: t.toHospitalName,
        reason: t.reason,
        urgency: t.urgency,
        status: t.status,
        requestedAt: t.requestedAt,
        approvedAt: t.approvedAt,
        completedAt: t.completedAt,
        ambulanceRequired: t.ambulanceRequired,
        assignedAmbulance: t.assignedAmbulance,
        estimatedArrival: t.estimatedArrival
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Network-wide resource sharing
router.get('/resources/shared', async (req, res) => {
  try {
    const { resourceType, location, specialty } = req.query;

    console.log('GET /api/network/resources/shared - Fetching shared resources');

    const hospitals = global.db.hospitals || [];
    const sharedResources = {
      beds: [],
      doctors: [],
      equipment: [],
      ambulances: []
    };

    // Aggregate available beds across network
    if (!resourceType || resourceType === 'beds') {
      const beds = global.db.beds || [];
      sharedResources.beds = beds
        .filter(b => b.status === 'available')
        .map(b => {
          const hospital = hospitals.find(h => h._id === b.hospitalId);
          return {
            id: b._id,
            hospitalId: b.hospitalId,
            hospitalName: hospital?.name,
            ward: b.ward,
            type: b.type,
            location: hospital?.location,
            distance: location ? calculateDistance(location, hospital?.coordinates) : null
          };
        })
        .sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    // Aggregate available doctors across network
    if (!resourceType || resourceType === 'doctors') {
      const doctors = global.db.doctors || [];
      sharedResources.doctors = doctors
        .filter(d => (!specialty || d.specialization === specialty) && d.status === 'available')
        .map(d => {
          const hospital = hospitals.find(h => h._id === d.hospitalId);
          return {
            id: d._id,
            name: d.name,
            specialization: d.specialization,
            hospitalId: d.hospitalId,
            hospitalName: hospital?.name,
            experience: d.experience,
            rating: d.rating,
            location: hospital?.location,
            distance: location ? calculateDistance(location, hospital?.coordinates) : null
          };
        })
        .sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    res.json({
      resourceType: resourceType || 'all',
      location: location || null,
      specialty: specialty || null,
      sharedResources
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Network-wide analytics
router.get('/analytics/overview', async (req, res) => {
  try {
    const { period } = req.query; // 'daily', 'weekly', 'monthly'

    console.log('GET /api/network/analytics/overview - Network-wide analytics');

    const hospitals = global.db.hospitals || [];
    const appointments = global.db.appointments || [];
    const telemedicineAppointments = global.db.telemedicineAppointments || [];
    const patientTransfers = global.db.patientTransfers || [];

    // Calculate date range
    const now = new Date();
    const periodStart = new Date();
    switch (period) {
      case 'weekly':
        periodStart.setDate(now.getDate() - 7);
        break;
      case 'monthly':
        periodStart.setMonth(now.getMonth() - 1);
        break;
      default: // daily
        periodStart.setDate(now.getDate() - 1);
    }

    // Filter data for period
    const periodAppointments = appointments.filter(a => new Date(a.createdAt) >= periodStart);
    const periodTelemedicine = telemedicineAppointments.filter(a => new Date(a.createdAt) >= periodStart);
    const periodTransfers = patientTransfers.filter(t => new Date(t.requestedAt) >= periodStart);

    // Network analytics
    const analytics = {
      period: period || 'daily',
      hospitals: {
        total: hospitals.length,
        active: hospitals.filter(h => h.status === 'active').length,
        byType: hospitals.reduce((acc, h) => {
          acc[h.type] = (acc[h.type] || 0) + 1;
          return acc;
        }, {})
      },
      appointments: {
        total: periodAppointments.length + periodTelemedicine.length,
        inPerson: periodAppointments.length,
        telemedicine: periodTelemedicine.length,
        byHospital: hospitals.map(h => ({
          hospitalId: h._id,
          hospitalName: h.name,
          count: periodAppointments.filter(a => a.hospitalId === h._id).length +
                 periodTelemedicine.filter(a => a.hospitalId === h._id).length
        }))
      },
      transfers: {
        total: periodTransfers.length,
        completed: periodTransfers.filter(t => t.status === 'completed').length,
        pending: periodTransfers.filter(t => t.status === 'pending').length,
        byUrgency: periodTransfers.reduce((acc, t) => {
          acc[t.urgency] = (acc[t.urgency] || 0) + 1;
          return acc;
        }, {})
      },
      utilization: {
        averageBedOccupancy: calculateAverageBedOccupancy(hospitals),
        averageDoctorUtilization: calculateAverageDoctorUtilization(hospitals),
        networkEfficiency: calculateNetworkEfficiency(hospitals, periodAppointments, periodTransfers)
      }
    };

    res.json({
      message: 'Network analytics generated successfully',
      analytics
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Emergency resource allocation across network
router.post('/emergency/allocate', async (req, res) => {
  try {
    const { emergencyType, location, requiredResources, patientCount } = req.body;

    if (!emergencyType || !location) {
      return res.status(400).json({ message: 'Emergency type and location are required' });
    }

    console.log(`POST /api/network/emergency/allocate - Emergency resource allocation for ${emergencyType}`);

    const hospitals = global.db.hospitals || [];
    const allocation = {
      emergencyId: global.generateId('emergency'),
      emergencyType,
      location,
      requiredResources: requiredResources || {},
      patientCount: patientCount || 1,
      allocatedResources: {},
      status: 'allocating',
      createdAt: new Date()
    };

    // Find nearest hospitals with required resources
    const nearbyHospitals = hospitals
      .filter(h => h.emergencyServices && h.status === 'active')
      .map(h => ({
        ...h,
        distance: calculateDistance(location, h.coordinates)
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3); // Top 3 nearest hospitals

    // Allocate resources
    allocation.allocatedResources = allocateEmergencyResources(nearbyHospitals, requiredResources, patientCount);

    // Create alerts for allocated hospitals
    for (const hospital of nearbyHospitals) {
      const hospitalAllocation = allocation.allocatedResources[hospital._id];
      if (hospitalAllocation && Object.keys(hospitalAllocation).length > 0) {
        const alert = {
          _id: global.generateId('alert'),
          alertType: 'emergency_allocation',
          severity: 'critical',
          message: `EMERGENCY: ${emergencyType} - Resources allocated to ${hospital.name}`,
          location: location,
          status: 'active',
          assignedTo: hospital._id,
          createdAt: new Date(),
          emergencyId: allocation.emergencyId,
          allocatedResources: hospitalAllocation
        };

        if (!global.db.alerts) global.db.alerts = [];
        global.db.alerts.push(alert);
      }
    }

    // Store allocation
    if (!global.db.emergencyAllocations) global.db.emergencyAllocations = [];
    global.db.emergencyAllocations.push(allocation);

    res.json({
      message: 'Emergency resources allocated successfully',
      allocation: {
        emergencyId: allocation.emergencyId,
        status: allocation.status,
        allocatedResources: allocation.allocatedResources
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Network communication - broadcast messages
router.post('/communication/broadcast', async (req, res) => {
  try {
    const { fromHospitalId, message, priority, targetHospitals } = req.body;

    if (!fromHospitalId || !message) {
      return res.status(400).json({ message: 'From hospital ID and message are required' });
    }

    const fromHospital = global.db.hospitals.find(h => h._id === fromHospitalId);
    if (!fromHospital) {
      return res.status(404).json({ message: 'Source hospital not found' });
    }

    const broadcast = {
      _id: global.generateId('broadcast'),
      fromHospitalId,
      fromHospitalName: fromHospital.name,
      message,
      priority: priority || 'normal',
      targetHospitals: targetHospitals || [], // empty array means all hospitals
      status: 'sent',
      sentAt: new Date(),
      readBy: []
    };

    // Store broadcast
    if (!global.db.networkBroadcasts) global.db.networkBroadcasts = [];
    global.db.networkBroadcasts.push(broadcast);

    // Create notifications for target hospitals
    const targetHospitalList = targetHospitals.length > 0
      ? global.db.hospitals.filter(h => targetHospitals.includes(h._id))
      : global.db.hospitals.filter(h => h._id !== fromHospitalId);

    for (const hospital of targetHospitalList) {
      const notification = {
        _id: global.generateId('notification'),
        hospitalId: hospital._id,
        type: 'network_broadcast',
        title: `Network Message from ${fromHospital.name}`,
        message: message,
        priority: priority || 'normal',
        read: false,
        createdAt: new Date(),
        broadcastId: broadcast._id
      };

      if (!global.db.hospitalNotifications) global.db.hospitalNotifications = [];
      global.db.hospitalNotifications.push(notification);
    }

    console.log(`POST /api/network/communication/broadcast - Network broadcast sent from ${fromHospital.name}`);
    res.json({
      message: 'Network broadcast sent successfully',
      broadcast: {
        id: broadcast._id,
        recipients: targetHospitalList.length,
        priority: broadcast.priority
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get network broadcasts for a hospital
router.get('/communication/broadcasts/:hospitalId', async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { limit = 20 } = req.query;

    console.log(`GET /api/network/communication/broadcasts/${hospitalId} - Fetching broadcasts`);

    const broadcasts = global.db.networkBroadcasts?.filter(b =>
      b.targetHospitals.length === 0 || b.targetHospitals.includes(hospitalId)
    ) || [];

    const hospitalBroadcasts = broadcasts
      .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
      .slice(0, parseInt(limit));

    res.json({
      hospitalId,
      total: hospitalBroadcasts.length,
      broadcasts: hospitalBroadcasts.map(b => ({
        id: b._id,
        fromHospital: b.fromHospitalName,
        message: b.message,
        priority: b.priority,
        sentAt: b.sentAt,
        read: b.readBy.includes(hospitalId)
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper functions

function calculateDistance(location1, location2) {
  // Simple distance calculation (in real implementation, use proper geolocation)
  if (!location1 || !location2) return 999;

  const [lat1, lon1] = location1.split(',').map(Number);
  const [lat2, lon2] = location2.split(',').map(Number);

  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function calculateAverageBedOccupancy(hospitals) {
  let totalBeds = 0;
  let occupiedBeds = 0;

  hospitals.forEach(hospital => {
    const hospitalBeds = global.db.beds?.filter(b => b.hospitalId === hospital._id) || [];
    totalBeds += hospitalBeds.length;
    occupiedBeds += hospitalBeds.filter(b => b.status === 'occupied').length;
  });

  return totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
}

function calculateAverageDoctorUtilization(hospitals) {
  let totalDoctors = 0;
  let activeDoctors = 0;

  hospitals.forEach(hospital => {
    const hospitalDoctors = global.db.doctors?.filter(d => d.hospitalId === hospital._id) || [];
    totalDoctors += hospitalDoctors.length;
    activeDoctors += hospitalDoctors.filter(d => d.status === 'available').length;
  });

  return totalDoctors > 0 ? Math.round((activeDoctors / totalDoctors) * 100) : 0;
}

function calculateNetworkEfficiency(hospitals, appointments, transfers) {
  const totalCapacity = hospitals.reduce((sum, h) => sum + (h.totalBeds || 0), 0);
  const totalAppointments = appointments.length;
  const successfulTransfers = transfers.filter(t => t.status === 'completed').length;

  // Simple efficiency calculation
  const appointmentEfficiency = totalCapacity > 0 ? Math.min((totalAppointments / totalCapacity) * 100, 100) : 0;
  const transferEfficiency = transfers.length > 0 ? (successfulTransfers / transfers.length) * 100 : 100;

  return Math.round((appointmentEfficiency + transferEfficiency) / 2);
}

function allocateEmergencyResources(nearbyHospitals, requiredResources, patientCount) {
  const allocation = {};

  nearbyHospitals.forEach(hospital => {
    allocation[hospital._id] = {};

    // Allocate beds
    if (requiredResources.beds) {
      const availableBeds = global.db.beds?.filter(b =>
        b.hospitalId === hospital._id && b.status === 'available'
      ) || [];
      allocation[hospital._id].beds = Math.min(availableBeds.length, requiredResources.beds);
    }

    // Allocate doctors
    if (requiredResources.doctors) {
      const availableDoctors = global.db.doctors?.filter(d =>
        d.hospitalId === hospital._id && d.status === 'available'
      ) || [];
      allocation[hospital._id].doctors = Math.min(availableDoctors.length, requiredResources.doctors);
    }

    // Allocate ambulances (simplified)
    if (requiredResources.ambulances) {
      allocation[hospital._id].ambulances = Math.min(hospital.ambulances || 2, requiredResources.ambulances);
    }
  });

  return allocation;
}

module.exports = router;