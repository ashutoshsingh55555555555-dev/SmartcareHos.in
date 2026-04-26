const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    console.log('GET /api/analytics/dashboard - Fetching dashboard analytics');

    const totalPatients = global.db.users?.length || 0;
    const totalDoctors = global.db.doctors?.length || 0;
    const totalHospitals = global.db.hospitals?.length || 0;

    // Appointments analytics
    const appointments = global.db.appointments || [];
    const telemedicineAppointments = global.db.telemedicineAppointments || [];
    const totalAppointments = appointments.length + telemedicineAppointments.length;

    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = appointments.filter(apt => apt.date === today).length +
                             telemedicineAppointments.filter(apt => apt.date === today).length;

    // Revenue analytics
    const invoices = global.db.invoices || [];
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const paidRevenue = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.totalAmount, 0);
    const pendingRevenue = totalRevenue - paidRevenue;

    // Emergency alerts analytics
    const alerts = global.db.alerts || [];
    const activeAlerts = alerts.filter(alert => alert.status === 'active').length;
    const criticalAlerts = alerts.filter(alert => alert.severity === 'critical').length;

    // Hospital occupancy
    const beds = global.db.beds || [];
    const totalBeds = beds.length;
    const occupiedBeds = beds.filter(bed => bed.status === 'occupied').length;
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentAppointments = appointments.filter(apt =>
      new Date(apt.createdAt) >= sevenDaysAgo
    ).length;

    const recentTelemedicine = telemedicineAppointments.filter(apt =>
      new Date(apt.createdAt) >= sevenDaysAgo
    ).length;

    const recentRevenue = invoices.filter(inv =>
      new Date(inv.createdAt) >= sevenDaysAgo
    ).reduce((sum, inv) => sum + inv.totalAmount, 0);

    const dashboard = {
      overview: {
        totalPatients,
        totalDoctors,
        totalHospitals,
        totalAppointments,
        totalRevenue: Math.round(totalRevenue),
        occupancyRate
      },
      appointments: {
        total: totalAppointments,
        today: todayAppointments,
        recent: recentAppointments + recentTelemedicine,
        telemedicine: telemedicineAppointments.length,
        regular: appointments.length
      },
      revenue: {
        total: Math.round(totalRevenue),
        paid: Math.round(paidRevenue),
        pending: Math.round(pendingRevenue),
        recent: Math.round(recentRevenue)
      },
      alerts: {
        active: activeAlerts,
        critical: criticalAlerts,
        resolved: alerts.filter(alert => alert.status === 'resolved').length
      },
      hospital: {
        totalBeds,
        occupiedBeds,
        availableBeds: totalBeds - occupiedBeds,
        occupancyRate
      },
      trends: {
        period: 'last_7_days',
        appointmentsGrowth: recentAppointments > 0 ? Math.round((recentAppointments / Math.max(totalAppointments, 1)) * 100) : 0,
        revenueGrowth: recentRevenue > 0 ? Math.round((recentRevenue / Math.max(totalRevenue, 1)) * 100) : 0
      }
    };

    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get monthly reports
router.get('/reports/monthly/:year/:month', async (req, res) => {
  try {
    const { year, month } = req.params;
    console.log(`GET /api/analytics/reports/monthly/${year}/${month} - Fetching monthly report`);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    // Filter data for the month
    const monthlyAppointments = global.db.appointments?.filter(apt =>
      new Date(apt.date) >= startDate && new Date(apt.date) < endDate
    ) || [];

    const monthlyTelemedicine = global.db.telemedicineAppointments?.filter(apt =>
      new Date(apt.date) >= startDate && new Date(apt.date) < endDate
    ) || [];

    const monthlyInvoices = global.db.invoices?.filter(inv =>
      new Date(inv.createdAt) >= startDate && new Date(inv.createdAt) < endDate
    ) || [];

    const monthlyPrescriptions = global.db.prescriptions?.filter(pres =>
      new Date(pres.prescribedDate) >= startDate && new Date(pres.prescribedDate) < endDate
    ) || [];

    // Department-wise appointments
    const departmentStats = {};
    [...monthlyAppointments, ...monthlyTelemedicine].forEach(apt => {
      const doctor = global.db.doctors.find(d => d._id === apt.doctorId || d._id === apt.doctor);
      if (doctor) {
        const dept = doctor.specialization;
        if (!departmentStats[dept]) {
          departmentStats[dept] = { appointments: 0, revenue: 0 };
        }
        departmentStats[dept].appointments++;
      }
    });

    // Revenue by department
    monthlyInvoices.forEach(inv => {
      const appointment = global.db.appointments.find(apt => apt._id === inv.appointmentId);
      if (appointment) {
        const doctor = global.db.doctors.find(d => d._id === appointment.doctor);
        if (doctor) {
          const dept = doctor.specialization;
          if (departmentStats[dept]) {
            departmentStats[dept].revenue += inv.totalAmount;
          }
        }
      }
    });

    const report = {
      period: `${year}-${month.toString().padStart(2, '0')}`,
      summary: {
        totalAppointments: monthlyAppointments.length + monthlyTelemedicine.length,
        telemedicineAppointments: monthlyTelemedicine.length,
        regularAppointments: monthlyAppointments.length,
        totalRevenue: Math.round(monthlyInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0)),
        totalPrescriptions: monthlyPrescriptions.length,
        averageRevenuePerAppointment: monthlyAppointments.length > 0 ?
          Math.round(monthlyInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0) / monthlyAppointments.length) : 0
      },
      departmentBreakdown: Object.entries(departmentStats).map(([dept, stats]) => ({
        department: dept,
        appointments: stats.appointments,
        revenue: Math.round(stats.revenue)
      })),
      dailyBreakdown: generateDailyBreakdown(monthlyAppointments, monthlyTelemedicine, monthlyInvoices, year, month),
      topPerformingDoctors: getTopDoctors(monthlyAppointments, monthlyTelemedicine, monthlyInvoices)
    };

    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get doctor performance analytics
router.get('/doctors/performance', async (req, res) => {
  try {
    console.log('GET /api/analytics/doctors/performance - Fetching doctor performance analytics');

    const doctors = global.db.doctors || [];
    const appointments = global.db.appointments || [];
    const telemedicineAppointments = global.db.telemedicineAppointments || [];
    const invoices = global.db.invoices || [];

    const performance = doctors.map(doctor => {
      const doctorAppointments = appointments.filter(apt => apt.doctor === doctor._id);
      const doctorTelemedicine = telemedicineAppointments.filter(apt => apt.patientId && apt.doctorId === doctor._id);
      const totalAppointments = doctorAppointments.length + doctorTelemedicine.length;

      const doctorInvoices = invoices.filter(inv => {
        const apt = appointments.find(a => a._id === inv.appointmentId);
        return apt && apt.doctor === doctor._id;
      });

      const totalRevenue = doctorInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
      const averageRating = doctor.rating || 4.5;

      return {
        doctorId: doctor._id,
        doctorName: doctor.name,
        specialization: doctor.specialization,
        totalAppointments,
        telemedicineAppointments: doctorTelemedicine.length,
        regularAppointments: doctorAppointments.length,
        totalRevenue: Math.round(totalRevenue),
        averageRevenuePerAppointment: totalAppointments > 0 ? Math.round(totalRevenue / totalAppointments) : 0,
        rating: averageRating,
        hospital: doctor.hospital
      };
    }).sort((a, b) => b.totalRevenue - a.totalRevenue);

    res.json({
      totalDoctors: doctors.length,
      performance: performance,
      topPerformers: performance.slice(0, 5),
      averageStats: {
        appointmentsPerDoctor: Math.round(performance.reduce((sum, doc) => sum + doc.totalAppointments, 0) / Math.max(doctors.length, 1)),
        revenuePerDoctor: Math.round(performance.reduce((sum, doc) => sum + doc.totalRevenue, 0) / Math.max(doctors.length, 1))
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient demographics and trends
router.get('/patients/demographics', async (req, res) => {
  try {
    console.log('GET /api/analytics/patients/demographics - Fetching patient demographics');

    const users = global.db.users || [];
    const appointments = global.db.appointments || [];
    const prescriptions = global.db.prescriptions || [];

    // Age distribution
    const ageGroups = {
      '0-18': 0,
      '19-35': 0,
      '36-50': 0,
      '51-65': 0,
      '65+': 0
    };

    users.forEach(user => {
      if (user.age <= 18) ageGroups['0-18']++;
      else if (user.age <= 35) ageGroups['19-35']++;
      else if (user.age <= 50) ageGroups['36-50']++;
      else if (user.age <= 65) ageGroups['51-65']++;
      else ageGroups['65+']++;
    });

    // Appointment frequency by patient
    const patientAppointmentFrequency = {};
    appointments.forEach(apt => {
      if (!patientAppointmentFrequency[apt.patient]) {
        patientAppointmentFrequency[apt.patient] = 0;
      }
      patientAppointmentFrequency[apt.patient]++;
    });

    const frequencyDistribution = {
      '1 appointment': 0,
      '2-3 appointments': 0,
      '4-6 appointments': 0,
      '7+ appointments': 0
    };

    Object.values(patientAppointmentFrequency).forEach(count => {
      if (count === 1) frequencyDistribution['1 appointment']++;
      else if (count <= 3) frequencyDistribution['2-3 appointments']++;
      else if (count <= 6) frequencyDistribution['4-6 appointments']++;
      else frequencyDistribution['7+ appointments']++;
    });

    // Most common conditions (from prescriptions)
    const conditions = {};
    prescriptions.forEach(pres => {
      if (pres.diagnosis) {
        if (!conditions[pres.diagnosis]) conditions[pres.diagnosis] = 0;
        conditions[pres.diagnosis]++;
      }
    });

    const topConditions = Object.entries(conditions)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([condition, count]) => ({ condition, count }));

    const demographics = {
      totalPatients: users.length,
      ageDistribution: ageGroups,
      genderDistribution: {
        male: users.filter(u => u.gender === 'male').length,
        female: users.filter(u => u.gender === 'female').length,
        other: users.filter(u => !['male', 'female'].includes(u.gender)).length
      },
      appointmentFrequency: frequencyDistribution,
      topMedicalConditions: topConditions,
      averageAppointmentsPerPatient: appointments.length / Math.max(users.length, 1),
      patientRetention: {
        returningPatients: Object.keys(patientAppointmentFrequency).filter(id => patientAppointmentFrequency[id] > 1).length,
        oneTimePatients: Object.keys(patientAppointmentFrequency).filter(id => patientAppointmentFrequency[id] === 1).length
      }
    };

    res.json(demographics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get hospital performance metrics
router.get('/hospitals/performance', async (req, res) => {
  try {
    console.log('GET /api/analytics/hospitals/performance - Fetching hospital performance');

    const hospitals = global.db.hospitals || [];
    const doctors = global.db.doctors || [];
    const appointments = global.db.appointments || [];
    const telemedicineAppointments = global.db.telemedicineAppointments || [];
    const beds = global.db.beds || [];
    const wards = global.db.wards || [];

    const performance = hospitals.map(hospital => {
      const hospitalDoctors = doctors.filter(d => d.hospital === hospital._id);
      const hospitalAppointments = appointments.filter(apt => {
        const doctor = doctors.find(d => d._id === apt.doctor);
        return doctor && doctor.hospital === hospital._id;
      });

      const hospitalTelemedicine = telemedicineAppointments.filter(apt => {
        const doctor = doctors.find(d => d._id === apt.doctorId);
        return doctor && doctor.hospital === hospital._id;
      });

      const hospitalBeds = beds.filter(bed => {
        const ward = wards.find(w => w._id === bed.wardId);
        return ward && ward.hospitalId === hospital._id;
      });

      const occupiedBeds = hospitalBeds.filter(bed => bed.status === 'occupied').length;
      const totalBeds = hospitalBeds.length;

      return {
        hospitalId: hospital._id,
        hospitalName: hospital.name,
        location: hospital.location,
        doctors: hospitalDoctors.length,
        totalAppointments: hospitalAppointments.length + hospitalTelemedicine.length,
        telemedicineAppointments: hospitalTelemedicine.length,
        regularAppointments: hospitalAppointments.length,
        totalBeds,
        occupiedBeds,
        availableBeds: totalBeds - occupiedBeds,
        occupancyRate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
        doctorsUtilization: hospitalDoctors.length > 0 ?
          Math.round((hospitalAppointments.length + hospitalTelemedicine.length) / hospitalDoctors.length) : 0
      };
    });

    res.json({
      totalHospitals: hospitals.length,
      performance: performance,
      networkStats: {
        totalDoctors: doctors.length,
        totalBeds: beds.length,
        totalAppointments: appointments.length + telemedicineAppointments.length,
        averageOccupancyRate: Math.round(performance.reduce((sum, h) => sum + h.occupancyRate, 0) / Math.max(hospitals.length, 1))
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper functions
function generateDailyBreakdown(appointments, telemedicine, invoices, year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const dailyData = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

    const dayAppointments = appointments.filter(apt => apt.date === dateStr).length;
    const dayTelemedicine = telemedicine.filter(apt => apt.date === dateStr).length;
    const dayRevenue = invoices.filter(inv =>
      new Date(inv.createdAt).toISOString().split('T')[0] === dateStr
    ).reduce((sum, inv) => sum + inv.totalAmount, 0);

    dailyData.push({
      date: dateStr,
      appointments: dayAppointments + dayTelemedicine,
      telemedicine: dayTelemedicine,
      revenue: Math.round(dayRevenue)
    });
  }

  return dailyData;
}

function getTopDoctors(appointments, telemedicine, invoices) {
  const doctorStats = {};

  // Count appointments per doctor
  [...appointments, ...telemedicine].forEach(apt => {
    const doctorId = apt.doctor || apt.doctorId;
    if (!doctorStats[doctorId]) {
      const doctor = global.db.doctors.find(d => d._id === doctorId);
      doctorStats[doctorId] = {
        id: doctorId,
        name: doctor?.name || 'Unknown',
        specialization: doctor?.specialization || 'Unknown',
        appointments: 0,
        revenue: 0
      };
    }
    doctorStats[doctorId].appointments++;
  });

  // Add revenue per doctor
  invoices.forEach(inv => {
    const appointment = appointments.find(apt => apt._id === inv.appointmentId);
    if (appointment) {
      const doctorId = appointment.doctor;
      if (doctorStats[doctorId]) {
        doctorStats[doctorId].revenue += inv.totalAmount;
      }
    }
  });

  return Object.values(doctorStats)
    .sort((a, b) => b.appointments - a.appointments)
    .slice(0, 5)
    .map(doc => ({
      ...doc,
      revenue: Math.round(doc.revenue)
    }));
}

module.exports = router;