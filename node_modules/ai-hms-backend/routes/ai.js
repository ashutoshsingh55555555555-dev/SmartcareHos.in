const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// AI Health Risk Assessment
router.post('/health/risk-assessment', async (req, res) => {
  try {
    const { patientId, symptoms, medicalHistory, vitals, lifestyle } = req.body;

    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get patient's medical history
    const prescriptions = global.db.prescriptions?.filter(p => p.patientId === patientId) || [];
    const appointments = global.db.appointments?.filter(a => a.patient === patientId) || [];
    const healthLogs = global.db.healthLogs?.filter(h => h.patientId === patientId) || [];

    // AI Risk Assessment Logic
    const riskAssessment = performRiskAssessment({
      patient,
      symptoms: symptoms || [],
      medicalHistory: medicalHistory || patient.medicalHistory || [],
      vitals: vitals || {},
      lifestyle: lifestyle || {},
      prescriptions,
      appointments,
      healthLogs
    });

    // Store assessment result
    const assessment = {
      _id: global.generateId('assessment'),
      patientId,
      patientName: patient.name,
      assessmentDate: new Date(),
      riskLevel: riskAssessment.riskLevel,
      riskScore: riskAssessment.riskScore,
      primaryConcerns: riskAssessment.primaryConcerns,
      recommendations: riskAssessment.recommendations,
      followUpActions: riskAssessment.followUpActions,
      inputData: {
        symptoms,
        medicalHistory,
        vitals,
        lifestyle
      }
    };

    if (!global.db.aiAssessments) global.db.aiAssessments = [];
    global.db.aiAssessments.push(assessment);

    // If high risk, create alert
    if (riskAssessment.riskLevel === 'high' || riskAssessment.riskLevel === 'critical') {
      const alert = {
        _id: global.generateId('alert'),
        patientId,
        patientName: patient.name,
        patientPhone: patient.phone,
        alertType: 'ai_risk',
        severity: riskAssessment.riskLevel === 'critical' ? 'critical' : 'high',
        message: `AI Risk Assessment: ${riskAssessment.primaryConcerns[0] || 'High health risk detected'}`,
        location: 'AI Analysis',
        vitals: vitals || {},
        status: 'active',
        assignedTo: null,
        responseTime: null,
        resolvedAt: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      if (!global.db.alerts) global.db.alerts = [];
      global.db.alerts.push(alert);
    }

    console.log(`POST /api/ai/health/risk-assessment - AI assessment completed for ${patient.name}: ${riskAssessment.riskLevel} risk`);
    res.json({
      message: 'AI health risk assessment completed',
      assessment: {
        riskLevel: riskAssessment.riskLevel,
        riskScore: riskAssessment.riskScore,
        primaryConcerns: riskAssessment.primaryConcerns,
        recommendations: riskAssessment.recommendations,
        followUpActions: riskAssessment.followUpActions
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Appointment Scheduling Optimization
router.post('/appointments/optimize', async (req, res) => {
  try {
    const { patientId, preferredDate, urgency, symptoms } = req.body;

    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // AI Scheduling Logic
    const optimization = optimizeAppointmentScheduling({
      patientId,
      preferredDate,
      urgency: urgency || 'normal',
      symptoms: symptoms || [],
      patientHistory: patient.medicalHistory || []
    });

    console.log(`POST /api/ai/appointments/optimize - AI scheduling optimization for ${patient.name}`);
    res.json({
      message: 'AI appointment optimization completed',
      optimization: {
        recommendedDoctor: optimization.recommendedDoctor,
        recommendedDate: optimization.recommendedDate,
        recommendedTime: optimization.recommendedTime,
        reasoning: optimization.reasoning,
        alternatives: optimization.alternatives
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Medical Diagnosis Suggestions
router.post('/diagnosis/suggest', async (req, res) => {
  try {
    const { symptoms, patientHistory, vitals, age, gender } = req.body;

    if (!symptoms || !Array.isArray(symptoms)) {
      return res.status(400).json({ message: 'Symptoms array is required' });
    }

    // AI Diagnosis Logic
    const diagnosis = generateDiagnosisSuggestions({
      symptoms,
      patientHistory: patientHistory || [],
      vitals: vitals || {},
      age: age || 30,
      gender: gender || 'unknown'
    });

    // Store diagnosis query for analytics
    const diagnosisQuery = {
      _id: global.generateId('diagnosis'),
      symptoms,
      patientHistory,
      vitals,
      age,
      gender,
      suggestions: diagnosis.suggestions,
      createdAt: new Date()
    };

    if (!global.db.aiDiagnoses) global.db.aiDiagnoses = [];
    global.db.aiDiagnoses.push(diagnosisQuery);

    console.log(`POST /api/ai/diagnosis/suggest - AI diagnosis suggestions generated for ${symptoms.length} symptoms`);
    res.json({
      message: 'AI diagnosis suggestions generated',
      diagnosis: {
        suggestions: diagnosis.suggestions,
        disclaimer: 'This is AI-generated information and should not replace professional medical advice. Please consult a healthcare provider for proper diagnosis.',
        confidence: diagnosis.confidence
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Predictive Analytics for Patient Outcomes
router.get('/predictive/outcomes/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get patient data for prediction
    const appointments = global.db.appointments?.filter(a => a.patient === patientId) || [];
    const prescriptions = global.db.prescriptions?.filter(p => p.patientId === patientId) || [];
    const healthLogs = global.db.healthLogs?.filter(h => h.patientId === patientId) || [];
    const telemedicineRecords = global.db.telemedicineRecords?.filter(r => r.patientId === patientId) || [];

    // AI Predictive Analytics Logic
    const predictions = generatePredictiveAnalytics({
      patient,
      appointments,
      prescriptions,
      healthLogs,
      telemedicineRecords
    });

    console.log(`GET /api/ai/predictive/outcomes/${patientId} - AI predictive analytics generated for ${patient.name}`);
    res.json({
      message: 'AI predictive analytics completed',
      predictions: {
        shortTermRisks: predictions.shortTermRisks,
        longTermOutcomes: predictions.longTermOutcomes,
        preventiveMeasures: predictions.preventiveMeasures,
        followUpSchedule: predictions.followUpSchedule
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Treatment Plan Optimization
router.post('/treatment/optimize', async (req, res) => {
  try {
    const { patientId, currentCondition, currentMedications, allergies, preferences } = req.body;

    if (!patientId || !currentCondition) {
      return res.status(400).json({ message: 'Patient ID and current condition are required' });
    }

    const patient = global.db.users.find(u => u._id === patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get patient history
    const prescriptions = global.db.prescriptions?.filter(p => p.patientId === patientId) || [];
    const healthLogs = global.db.healthLogs?.filter(h => h.patientId === patientId) || [];

    // AI Treatment Optimization Logic
    const treatmentPlan = optimizeTreatmentPlan({
      patient,
      currentCondition,
      currentMedications: currentMedications || [],
      allergies: allergies || [],
      preferences: preferences || {},
      prescriptionHistory: prescriptions,
      healthLogs
    });

    // Store treatment plan
    const plan = {
      _id: global.generateId('treatment'),
      patientId,
      patientName: patient.name,
      condition: currentCondition,
      optimizedPlan: treatmentPlan,
      createdAt: new Date()
    };

    if (!global.db.aiTreatmentPlans) global.db.aiTreatmentPlans = [];
    global.db.aiTreatmentPlans.push(plan);

    console.log(`POST /api/ai/treatment/optimize - AI treatment plan optimized for ${patient.name}`);
    res.json({
      message: 'AI treatment plan optimization completed',
      treatmentPlan: {
        medications: treatmentPlan.medications,
        lifestyle: treatmentPlan.lifestyle,
        monitoring: treatmentPlan.monitoring,
        followUp: treatmentPlan.followUp,
        alternatives: treatmentPlan.alternatives
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Hospital Resource Optimization
router.get('/hospital/resources/optimize', async (req, res) => {
  try {
    console.log('GET /api/ai/hospital/resources/optimize - AI hospital resource optimization');

    const beds = global.db.beds || [];
    const appointments = global.db.appointments || [];
    const telemedicineAppointments = global.db.telemedicineAppointments || [];
    const staffSchedules = global.db.staffSchedules || [];

    // AI Resource Optimization Logic
    const optimization = optimizeHospitalResources({
      beds,
      appointments: [...appointments, ...telemedicineAppointments],
      staffSchedules
    });

    res.json({
      message: 'AI hospital resource optimization completed',
      optimization: {
        bedUtilization: optimization.bedUtilization,
        staffEfficiency: optimization.staffEfficiency,
        appointmentDistribution: optimization.appointmentDistribution,
        recommendations: optimization.recommendations
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Emergency Response Optimization
router.post('/emergency/optimize', async (req, res) => {
  try {
    const { alertId, availableResources } = req.body;

    if (!alertId) {
      return res.status(400).json({ message: 'Alert ID is required' });
    }

    const alert = global.db.alerts?.find(a => a._id === alertId);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // AI Emergency Response Logic
    const response = optimizeEmergencyResponse({
      alert,
      availableResources: availableResources || {},
      hospitalData: {
        doctors: global.db.doctors || [],
        beds: global.db.beds || [],
        staffSchedules: global.db.staffSchedules || []
      }
    });

    console.log(`POST /api/ai/emergency/optimize - AI emergency response optimized for alert ${alertId}`);
    res.json({
      message: 'AI emergency response optimization completed',
      response: {
        priority: response.priority,
        recommendedResources: response.recommendedResources,
        estimatedResponseTime: response.estimatedResponseTime,
        actionPlan: response.actionPlan
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get AI Analytics and Insights
router.get('/analytics/insights', async (req, res) => {
  try {
    console.log('GET /api/ai/analytics/insights - AI analytics insights');

    const assessments = global.db.aiAssessments || [];
    const diagnoses = global.db.aiDiagnoses || [];
    const treatmentPlans = global.db.aiTreatmentPlans || [];

    // Generate AI usage insights
    const insights = {
      totalAssessments: assessments.length,
      riskDistribution: {
        low: assessments.filter(a => a.riskLevel === 'low').length,
        medium: assessments.filter(a => a.riskLevel === 'medium').length,
        high: assessments.filter(a => a.riskLevel === 'high').length,
        critical: assessments.filter(a => a.riskLevel === 'critical').length
      },
      commonSymptoms: getCommonSymptoms(diagnoses),
      treatmentSuccess: calculateTreatmentSuccess(treatmentPlans),
      aiAccuracy: calculateAIAccuracy(assessments),
      usageTrends: getUsageTrends(assessments, diagnoses, treatmentPlans)
    };

    res.json({
      message: 'AI analytics insights generated',
      insights
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper Functions for AI Logic

function performRiskAssessment(data) {
  const { patient, symptoms, medicalHistory, vitals, lifestyle, prescriptions, appointments, healthLogs } = data;

  let riskScore = 0;
  const concerns = [];
  const recommendations = [];
  const followUpActions = [];

  // Age-based risk
  if (patient.age > 65) {
    riskScore += 20;
    concerns.push('Age-related health risks');
  }

  // Medical history analysis
  const chronicConditions = medicalHistory.filter(h => h.toLowerCase().includes('diabetes') || h.toLowerCase().includes('hypertension') || h.toLowerCase().includes('heart'));
  riskScore += chronicConditions.length * 15;
  if (chronicConditions.length > 0) {
    concerns.push('Chronic conditions detected');
  }

  // Symptoms analysis
  const severeSymptoms = symptoms.filter(s => s.toLowerCase().includes('chest pain') || s.toLowerCase().includes('shortness of breath') || s.toLowerCase().includes('severe pain'));
  riskScore += severeSymptoms.length * 25;
  if (severeSymptoms.length > 0) {
    concerns.push('Severe symptoms present');
  }

  // Vitals analysis
  if (vitals.bloodPressure) {
    const [systolic] = vitals.bloodPressure.split('/').map(Number);
    if (systolic > 180) riskScore += 30;
    else if (systolic > 140) riskScore += 15;
  }

  if (vitals.bloodSugar > 300) riskScore += 25;
  else if (vitals.bloodSugar > 200) riskScore += 15;

  // Lifestyle factors
  if (lifestyle.smoking === 'yes') riskScore += 20;
  if (lifestyle.alcohol === 'heavy') riskScore += 15;
  if (!lifestyle.exercise || lifestyle.exercise === 'none') riskScore += 10;

  // Appointment frequency (frequent visits may indicate higher risk)
  if (appointments.length > 10) {
    riskScore += 10;
    concerns.push('Frequent medical visits');
  }

  // Determine risk level
  let riskLevel = 'low';
  if (riskScore >= 80) riskLevel = 'critical';
  else if (riskScore >= 50) riskLevel = 'high';
  else if (riskScore >= 25) riskLevel = 'medium';

  // Generate recommendations
  if (riskLevel === 'high' || riskLevel === 'critical') {
    recommendations.push('Immediate medical consultation recommended');
    followUpActions.push('Schedule appointment with specialist');
  }

  if (chronicConditions.length > 0) {
    recommendations.push('Regular monitoring of chronic conditions');
  }

  if (lifestyle.smoking === 'yes') {
    recommendations.push('Smoking cessation program recommended');
  }

  return {
    riskLevel,
    riskScore,
    primaryConcerns: concerns.slice(0, 3),
    recommendations,
    followUpActions
  };
}

function optimizeAppointmentScheduling(data) {
  const { patientId, preferredDate, urgency, symptoms } = data;

  // Simple AI logic for demonstration
  const doctors = global.db.doctors || [];
  const appointments = global.db.appointments?.filter(a => a.date === preferredDate) || [];

  // Find doctor with least appointments on preferred date
  const doctorAvailability = doctors.map(doctor => ({
    ...doctor,
    appointmentCount: appointments.filter(a => a.doctor === doctor._id).length
  }));

  const recommendedDoctor = doctorAvailability.sort((a, b) => a.appointmentCount - b.appointmentCount)[0];

  // Find earliest available slot
  const availableSlots = findAvailableSlots(recommendedDoctor._id, preferredDate);
  const recommendedTime = availableSlots.length > 0 ? availableSlots[0].time : '09:00';

  return {
    recommendedDoctor: {
      id: recommendedDoctor._id,
      name: recommendedDoctor.name,
      specialization: recommendedDoctor.specialization
    },
    recommendedDate: preferredDate,
    recommendedTime,
    reasoning: urgency === 'urgent' ? 'Urgent case prioritized for earliest available slot' : 'Optimized based on doctor availability and patient history',
    alternatives: availableSlots.slice(1, 4).map(slot => ({ time: slot.time }))
  };
}

function generateDiagnosisSuggestions(data) {
  const { symptoms, patientHistory, vitals, age, gender } = data;

  // Simple rule-based diagnosis suggestions (in real AI, this would use ML models)
  const suggestions = [];

  // Common symptom patterns
  if (symptoms.includes('fever') && symptoms.includes('cough')) {
    suggestions.push({
      condition: 'Respiratory Infection',
      probability: 0.75,
      symptoms: ['fever', 'cough'],
      recommendations: ['Rest', 'Hydration', 'Antipyretics if needed']
    });
  }

  if (symptoms.includes('chest pain') && vitals.heartRate > 100) {
    suggestions.push({
      condition: 'Cardiac Concern',
      probability: 0.85,
      symptoms: ['chest pain', 'elevated heart rate'],
      recommendations: ['Seek immediate medical attention', 'Monitor vital signs']
    });
  }

  if (symptoms.includes('headache') && symptoms.includes('nausea')) {
    suggestions.push({
      condition: 'Migraine or Tension Headache',
      probability: 0.65,
      symptoms: ['headache', 'nausea'],
      recommendations: ['Pain relief medication', 'Rest in dark room', 'Hydration']
    });
  }

  // Age-specific considerations
  if (age > 65 && symptoms.includes('fatigue')) {
    suggestions.push({
      condition: 'Age-related Fatigue',
      probability: 0.60,
      symptoms: ['fatigue'],
      recommendations: ['Comprehensive geriatric assessment', 'Nutrition evaluation']
    });
  }

  return {
    suggestions: suggestions.slice(0, 3),
    confidence: 'medium'
  };
}

function generatePredictiveAnalytics(data) {
  const { patient, appointments, prescriptions, healthLogs } = data;

  const predictions = {
    shortTermRisks: [],
    longTermOutcomes: [],
    preventiveMeasures: [],
    followUpSchedule: []
  };

  // Analyze appointment patterns
  const appointmentFrequency = appointments.length;
  if (appointmentFrequency > 12) { // More than monthly
    predictions.shortTermRisks.push('Frequent medical visits indicate potential chronic condition management needs');
  }

  // Analyze prescriptions
  const chronicMeds = prescriptions.filter(p => p.medications.some(m => m.toLowerCase().includes('metformin') || m.toLowerCase().includes('insulin')));
  if (chronicMeds.length > 0) {
    predictions.longTermOutcomes.push('Diabetes management will require ongoing monitoring');
    predictions.preventiveMeasures.push('Regular blood sugar monitoring and lifestyle management');
    predictions.followUpSchedule.push('Monthly endocrinologist visits recommended');
  }

  // Health logs analysis
  const recentBloodSugar = healthLogs.filter(h => h.type === 'blood_sugar').slice(-5);
  if (recentBloodSugar.length > 0) {
    const avgBloodSugar = recentBloodSugar.reduce((sum, log) => sum + log.value, 0) / recentBloodSugar.length;
    if (avgBloodSugar > 200) {
      predictions.shortTermRisks.push('Elevated average blood sugar levels detected');
      predictions.preventiveMeasures.push('Intensify diabetes management plan');
    }
  }

  return predictions;
}

function optimizeTreatmentPlan(data) {
  const { currentCondition, currentMedications, allergies, preferences } = data;

  const plan = {
    medications: [],
    lifestyle: [],
    monitoring: [],
    followUp: [],
    alternatives: []
  };

  // Treatment optimization logic based on condition
  if (currentCondition.toLowerCase().includes('diabetes')) {
    plan.medications = [
      'Metformin 500mg twice daily',
      'Blood sugar monitoring supplies'
    ];

    if (!allergies.includes('metformin')) {
      plan.alternatives.push('Consider GLP-1 receptor agonists if metformin ineffective');
    }

    plan.lifestyle = [
      'Regular exercise (30 minutes daily)',
      'Low carbohydrate diet',
      'Weight management'
    ];

    plan.monitoring = [
      'Daily blood sugar monitoring',
      'Monthly HbA1c testing',
      'Regular eye and foot exams'
    ];

    plan.followUp = [
      'Endocrinologist visit every 3 months',
      'Primary care visit every month'
    ];
  }

  return plan;
}

function optimizeHospitalResources(data) {
  const { beds, appointments, staffSchedules } = data;

  const totalBeds = beds.length;
  const occupiedBeds = beds.filter(b => b.status === 'occupied').length;
  const utilizationRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  // Staff efficiency analysis
  const totalStaff = staffSchedules.length;
  const workingHours = staffSchedules.reduce((sum, s) => {
    if (s.startTime && s.endTime) {
      const start = parseInt(s.startTime.split(':')[0]);
      const end = parseInt(s.endTime.split(':')[0]);
      return sum + (end - start);
    }
    return sum;
  }, 0);

  const averageHoursPerStaff = totalStaff > 0 ? workingHours / totalStaff : 0;

  return {
    bedUtilization: {
      rate: utilizationRate,
      status: utilizationRate > 90 ? 'overutilized' : utilizationRate > 70 ? 'optimal' : 'underutilized'
    },
    staffEfficiency: {
      averageHours: Math.round(averageHoursPerStaff),
      status: averageHoursPerStaff > 8 ? 'optimal' : 'needs optimization'
    },
    appointmentDistribution: {
      total: appointments.length,
      peakHours: '9-11 AM and 2-4 PM'
    },
    recommendations: [
      utilizationRate > 90 ? 'Consider adding more beds' : 'Bed utilization is optimal',
      averageHoursPerStaff < 6 ? 'Review staff scheduling for better coverage' : 'Staff scheduling is efficient'
    ]
  };
}

function optimizeEmergencyResponse(data) {
  const { alert, availableResources } = data;

  const response = {
    priority: 'medium',
    recommendedResources: [],
    estimatedResponseTime: '15-30 minutes',
    actionPlan: []
  };

  // Determine priority based on alert type and severity
  if (alert.severity === 'critical') {
    response.priority = 'critical';
    response.estimatedResponseTime = '5-10 minutes';
    response.recommendedResources = ['Ambulance', 'Emergency physician', 'Critical care nurse'];
    response.actionPlan = [
      'Dispatch ambulance immediately',
      'Alert emergency response team',
      'Prepare emergency room',
      'Notify patient\'s emergency contacts'
    ];
  } else if (alert.alertType === 'emergency') {
    response.priority = 'high';
    response.estimatedResponseTime = '10-20 minutes';
    response.recommendedResources = ['Emergency physician', 'Nurse'];
    response.actionPlan = [
      'Assign nearest available physician',
      'Prepare examination room',
      'Gather patient history from alert'
    ];
  }

  return response;
}

function getCommonSymptoms(diagnoses) {
  const symptomCount = {};
  diagnoses.forEach(d => {
    d.symptoms.forEach(symptom => {
      symptomCount[symptom] = (symptomCount[symptom] || 0) + 1;
    });
  });

  return Object.entries(symptomCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([symptom, count]) => ({ symptom, count }));
}

function calculateTreatmentSuccess(treatmentPlans) {
  // Simple success calculation based on plan completion
  const completedPlans = treatmentPlans.filter(p => p.optimizedPlan.followUp && p.optimizedPlan.followUp.length > 0).length;
  return treatmentPlans.length > 0 ? Math.round((completedPlans / treatmentPlans.length) * 100) : 0;
}

function calculateAIAccuracy(assessments) {
  // Mock accuracy calculation
  return 78; // 78% accuracy
}

function getUsageTrends(assessments, diagnoses, treatmentPlans) {
  // Simple trend analysis
  const totalUsage = assessments.length + diagnoses.length + treatmentPlans.length;
  return {
    totalQueries: totalUsage,
    growth: totalUsage > 10 ? 'increasing' : 'stable',
    peakUsage: '2-4 PM'
  };
}

function findAvailableSlots(doctorId, date) {
  const existingAppointments = global.db.appointments?.filter(
    apt => apt.doctor === doctorId && apt.date === date && apt.status !== 'cancelled'
  ) || [];

  const telemedicineAppointments = global.db.telemedicineAppointments?.filter(
    apt => apt.doctorId === doctorId && apt.date === date && apt.status !== 'cancelled'
  ) || [];

  const allAppointments = [...existingAppointments, ...telemedicineAppointments];

  const timeSlots = [];
  for (let hour = 9; hour < 17; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const isBooked = allAppointments.some(apt => apt.time === time);
      if (!isBooked) {
        timeSlots.push({ time, available: true });
      }
    }
  }

  return timeSlots;
}

module.exports = router;
