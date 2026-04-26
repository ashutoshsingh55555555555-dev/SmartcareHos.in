const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all wards in a hospital
router.get('/wards/:hospitalId', async (req, res) => {
  try {
    const { hospitalId } = req.params;
    console.log(`GET /api/hospital/wards/${hospitalId} - Fetching hospital wards`);

    const hospital = global.db.hospitals.find(h => h._id === hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const wards = global.db.wards?.filter(w => w.hospitalId === hospitalId) || [];

    const wardsWithDetails = wards.map(ward => {
      const beds = global.db.beds?.filter(b => b.wardId === ward._id) || [];
      const occupiedBeds = beds.filter(b => b.status === 'occupied').length;
      const totalBeds = beds.length;

      return {
        ...ward,
        beds: {
          total: totalBeds,
          occupied: occupiedBeds,
          available: totalBeds - occupiedBeds,
          occupancyRate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0
        },
        patients: beds.filter(b => b.patientId).map(b => ({
          bedId: b._id,
          patientId: b.patientId,
          patientName: b.patientName,
          admissionDate: b.admissionDate
        }))
      };
    });

    res.json({
      hospital: hospital.name,
      totalWards: wardsWithDetails.length,
      wards: wardsWithDetails
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new ward
router.post('/ward', async (req, res) => {
  try {
    const { hospitalId, name, type, floor, capacity } = req.body;

    if (!hospitalId || !name || !type) {
      return res.status(400).json({ message: 'Hospital ID, ward name, and type are required' });
    }

    const hospital = global.db.hospitals.find(h => h._id === hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const ward = {
      _id: global.generateId('ward'),
      hospitalId,
      name,
      type, // 'general', 'icu', 'emergency', 'maternity', 'pediatric', 'surgical'
      floor: floor || 1,
      capacity: capacity || 20,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Add to database
    if (!global.db.wards) global.db.wards = [];
    global.db.wards.push(ward);

    console.log(`POST /api/hospital/ward - Ward ${name} created in ${hospital.name}`);
    res.json({ message: 'Ward created successfully', ward });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all beds in a ward
router.get('/beds/:wardId', async (req, res) => {
  try {
    console.log(`GET /api/hospital/beds/${req.params.wardId} - Fetching ward beds`);
    const beds = global.db.beds?.filter(b => b.wardId === req.params.wardId) || [];

    const bedsWithDetails = beds.map(bed => ({
      ...bed,
      patient: bed.patientId ? {
        id: bed.patientId,
        name: bed.patientName,
        admissionDate: bed.admissionDate,
        expectedDischarge: bed.expectedDischarge
      } : null
    }));

    res.json({
      wardId: req.params.wardId,
      totalBeds: bedsWithDetails.length,
      occupied: bedsWithDetails.filter(b => b.status === 'occupied').length,
      available: bedsWithDetails.filter(b => b.status === 'available').length,
      maintenance: bedsWithDetails.filter(b => b.status === 'maintenance').length,
      beds: bedsWithDetails
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add beds to a ward
router.post('/beds', async (req, res) => {
  try {
    const { wardId, bedNumbers } = req.body;

    if (!wardId || !bedNumbers || !Array.isArray(bedNumbers)) {
      return res.status(400).json({ message: 'Ward ID and bed numbers array are required' });
    }

    const ward = global.db.wards.find(w => w._id === wardId);
    if (!ward) {
      return res.status(404).json({ message: 'Ward not found' });
    }

    const newBeds = bedNumbers.map(bedNumber => ({
      _id: global.generateId('bed'),
      wardId,
      bedNumber,
      status: 'available', // 'available', 'occupied', 'maintenance'
      patientId: null,
      patientName: null,
      admissionDate: null,
      expectedDischarge: null,
      createdAt: new Date()
    }));

    // Add to database
    if (!global.db.beds) global.db.beds = [];
    global.db.beds.push(...newBeds);

    console.log(`POST /api/hospital/beds - ${newBeds.length} beds added to ward ${ward.name}`);
    res.json({ message: `${newBeds.length} beds added successfully`, beds: newBeds });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Allocate bed to patient
router.post('/bed/allocate', async (req, res) => {
  try {
    const { bedId, patientId, admissionReason, expectedDischarge } = req.body;

    if (!bedId || !patientId) {
      return res.status(400).json({ message: 'Bed ID and patient ID are required' });
    }

    const bed = global.db.beds?.find(b => b._id === bedId);
    const patient = global.db.users.find(u => u._id === patientId);

    if (!bed) {
      return res.status(404).json({ message: 'Bed not found' });
    }
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (bed.status !== 'available') {
      return res.status(409).json({ message: 'Bed is not available for allocation' });
    }

    // Allocate bed
    bed.status = 'occupied';
    bed.patientId = patientId;
    bed.patientName = patient.name;
    bed.admissionDate = new Date();
    bed.admissionReason = admissionReason || 'Medical admission';
    bed.expectedDischarge = expectedDischarge ? new Date(expectedDischarge) : null;
    bed.updatedAt = new Date();

    console.log(`POST /api/hospital/bed/allocate - Bed ${bed.bedNumber} allocated to ${patient.name}`);
    res.json({ message: 'Bed allocated successfully', allocation: bed });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Discharge patient from bed
router.post('/bed/discharge/:bedId', async (req, res) => {
  try {
    const { bedId } = req.params;
    const { dischargeNotes } = req.body;

    const bed = global.db.beds?.find(b => b._id === bedId);
    if (!bed) {
      return res.status(404).json({ message: 'Bed not found' });
    }

    if (bed.status !== 'occupied') {
      return res.status(400).json({ message: 'Bed is not occupied' });
    }

    // Record discharge
    const dischargeRecord = {
      bedId,
      patientId: bed.patientId,
      patientName: bed.patientName,
      admissionDate: bed.admissionDate,
      dischargeDate: new Date(),
      lengthOfStay: Math.ceil((new Date() - new Date(bed.admissionDate)) / (1000 * 60 * 60 * 24)), // days
      dischargeNotes: dischargeNotes || '',
      wardId: bed.wardId
    };

    // Add to discharge records
    if (!global.db.dischargeRecords) global.db.dischargeRecords = [];
    global.db.dischargeRecords.push(dischargeRecord);

    // Free up bed
    bed.status = 'available';
    bed.patientId = null;
    bed.patientName = null;
    bed.admissionDate = null;
    bed.admissionReason = null;
    bed.expectedDischarge = null;
    bed.updatedAt = new Date();

    console.log(`POST /api/hospital/bed/discharge/${bedId} - Patient ${dischargeRecord.patientName} discharged`);
    res.json({ message: 'Patient discharged successfully', discharge: dischargeRecord });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get staff schedule for a hospital
router.get('/staff/schedule/:hospitalId', async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { date } = req.query;

    console.log(`GET /api/hospital/staff/schedule/${hospitalId} - Fetching staff schedule`);

    const hospital = global.db.hospitals.find(h => h._id === hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const targetDate = date || new Date().toISOString().split('T')[0];
    const staffSchedules = global.db.staffSchedules?.filter(s => s.hospitalId === hospitalId && s.date === targetDate) || [];

    // Get doctors working at this hospital
    const hospitalDoctors = global.db.doctors.filter(d => d.hospital === hospitalId);

    const schedule = {
      hospital: hospital.name,
      date: targetDate,
      totalStaff: staffSchedules.length,
      doctors: hospitalDoctors.map(doctor => {
        const doctorSchedule = staffSchedules.find(s => s.staffId === doctor._id);
        return {
          id: doctor._id,
          name: doctor.name,
          specialization: doctor.specialization,
          shift: doctorSchedule?.shift || 'off',
          startTime: doctorSchedule?.startTime || null,
          endTime: doctorSchedule?.endTime || null
        };
      }),
      nurses: staffSchedules.filter(s => s.staffType === 'nurse').map(schedule => ({
        id: schedule.staffId,
        name: schedule.staffName,
        shift: schedule.shift,
        startTime: schedule.startTime,
        endTime: schedule.endTime
      }))
    };

    res.json(schedule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Schedule staff shift
router.post('/staff/schedule', async (req, res) => {
  try {
    const { hospitalId, staffId, staffName, staffType, date, shift, startTime, endTime } = req.body;

    if (!hospitalId || !staffId || !date || !shift) {
      return res.status(400).json({ message: 'Hospital ID, staff ID, date, and shift are required' });
    }

    const hospital = global.db.hospitals.find(h => h._id === hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    // Check for existing schedule
    const existingSchedule = global.db.staffSchedules?.find(
      s => s.staffId === staffId && s.date === date
    );

    if (existingSchedule) {
      return res.status(409).json({ message: 'Staff member already has a schedule for this date' });
    }

    const schedule = {
      _id: global.generateId('schedule'),
      hospitalId,
      staffId,
      staffName,
      staffType: staffType || 'doctor', // 'doctor', 'nurse', 'technician'
      date,
      shift, // 'morning', 'evening', 'night', 'off'
      startTime: startTime || (shift === 'morning' ? '09:00' : shift === 'evening' ? '14:00' : shift === 'night' ? '22:00' : null),
      endTime: endTime || (shift === 'morning' ? '17:00' : shift === 'evening' ? '22:00' : shift === 'night' ? '06:00' : null),
      createdAt: new Date()
    };

    // Add to database
    if (!global.db.staffSchedules) global.db.staffSchedules = [];
    global.db.staffSchedules.push(schedule);

    console.log(`POST /api/hospital/staff/schedule - ${staffName} scheduled for ${shift} shift on ${date}`);
    res.json({ message: 'Staff schedule created successfully', schedule });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get hospital occupancy report
router.get('/occupancy/:hospitalId', async (req, res) => {
  try {
    const { hospitalId } = req.params;
    console.log(`GET /api/hospital/occupancy/${hospitalId} - Fetching hospital occupancy`);

    const hospital = global.db.hospitals.find(h => h._id === hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const wards = global.db.wards?.filter(w => w.hospitalId === hospitalId) || [];
    const beds = global.db.beds?.filter(b => wards.some(w => w._id === b.wardId)) || [];

    const totalBeds = beds.length;
    const occupiedBeds = beds.filter(b => b.status === 'occupied').length;
    const availableBeds = beds.filter(b => b.status === 'available').length;

    const wardOccupancy = wards.map(ward => {
      const wardBeds = beds.filter(b => b.wardId === ward._id);
      const wardOccupied = wardBeds.filter(b => b.status === 'occupied').length;

      return {
        wardId: ward._id,
        wardName: ward.name,
        wardType: ward.type,
        totalBeds: wardBeds.length,
        occupiedBeds: wardOccupied,
        occupancyRate: wardBeds.length > 0 ? Math.round((wardOccupied / wardBeds.length) * 100) : 0
      };
    });

    const occupancy = {
      hospital: hospital.name,
      totalBeds,
      occupiedBeds,
      availableBeds,
      overallOccupancyRate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
      wardBreakdown: wardOccupancy,
      criticalWards: wardOccupancy.filter(w => w.occupancyRate > 90).length
    };

    res.json(occupancy);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get discharge records
router.get('/discharges/:hospitalId', async (req, res) => {
  try {
    console.log(`GET /api/hospital/discharges/${req.params.hospitalId} - Fetching discharge records`);
    const discharges = global.db.dischargeRecords?.filter(d => {
      const bed = global.db.beds?.find(b => b._id === d.bedId);
      const ward = global.db.wards?.find(w => w._id === bed?.wardId);
      return ward?.hospitalId === req.params.hospitalId;
    }) || [];

    res.json({
      hospitalId: req.params.hospitalId,
      totalDischarges: discharges.length,
      recentDischarges: discharges.slice(-10).sort((a, b) => new Date(b.dischargeDate) - new Date(a.dischargeDate))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DEBUG: View all hospital management data
router.get('/debug/:hospitalId', (req, res) => {
  const hospitalId = req.params.hospitalId;
  const wards = global.db.wards?.filter(w => w.hospitalId === hospitalId) || [];
  const beds = global.db.beds?.filter(b => wards.some(w => w._id === b.wardId)) || [];
  const schedules = global.db.staffSchedules?.filter(s => s.hospitalId === hospitalId) || [];
  const discharges = global.db.dischargeRecords?.filter(d => {
    const bed = beds.find(b => b._id === d.bedId);
    return bed;
  }) || [];

  res.json({
    hospital: global.db.hospitals.find(h => h._id === hospitalId),
    wards: wards.length,
    beds: beds.length,
    staffSchedules: schedules.length,
    dischargeRecords: discharges.length,
    data: {
      wards,
      beds: beds.slice(0, 5), // First 5 beds
      schedules: schedules.slice(0, 5), // First 5 schedules
      discharges: discharges.slice(0, 5) // First 5 discharges
    }
  });
});

module.exports = router;