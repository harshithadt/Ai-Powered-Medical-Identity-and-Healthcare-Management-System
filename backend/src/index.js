const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const users = [
  {
    id: 'USER-ADMIN',
    role: 'admin',
    name: 'System Administrator',
    email: 'admin@mediid.local',
    phone: '9999999999',
    dob: '1980-01-01',
    governmentId: 'ADMIN-000',
    password: 'admin123',
    createdAt: new Date().toISOString()
  },
  {
    id: 'USER-DR1',
    role: 'doctor',
    name: 'Dr. Asha Reddy',
    email: 'asha@mediid.local',
    phone: '9001002000',
    dob: '1985-05-03',
    governmentId: 'DR-ASHA-01',
    password: 'doctor123',
    createdAt: new Date().toISOString()
  }
];
const healthIds = [];
const records = [];
const appointments = [];
const emergencyProfiles = [];
const doctors = [
  { id: 'DR-1', userId: 'USER-DR1', name: 'Dr. Asha Reddy', specialty: 'General Physician', licenseNo: 'LIC-1001', hospitalId: 'HOSP-1' }
];
const hospitals = [
  { id: 'HOSP-1', name: 'City General Hospital', location: 'Downtown', specialties: ['General Medicine', 'Cardiology'], capacity: 120 }
];
const prescriptions = [];
const claims = [];
const authTokens = {};

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
};

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Authorization header missing or malformed' });
  }

  const token = parts[1];
  const userId = authTokens[token];
  const user = users.find((item) => item.id === userId);
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  req.user = user;
  next();
};

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};

app.get('/', (req, res) => {
  res.json({ message: 'MediID backend is running' });
});

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = users.find((item) => item.email === email && item.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = uuidv4();
  authTokens[token] = user.id;
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/v1/auth/logout', authenticate, (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.split(' ')[1];
  delete authTokens[token];
  res.json({ message: 'Logged out' });
});

app.get('/api/v1/users/me', authenticate, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/v1/health-id/register', (req, res) => {
  const { name, email, phone, governmentId, dob, password } = req.body;
  if (!name || !email || !governmentId || !password) {
    return res.status(400).json({ error: 'Name, email, governmentId, and password are required' });
  }

  const patientId = uuidv4();
  const healthId = `MEDI-${uuidv4()}`;

  const user = {
    id: patientId,
    role: 'patient',
    name,
    email,
    phone,
    dob,
    governmentId,
    password,
    createdAt: new Date().toISOString()
  };
  const healthIdentity = { id: uuidv4(), userId: patientId, healthId, governmentId, createdAt: new Date().toISOString() };

  users.push(user);
  healthIds.push(healthIdentity);

  emergencyProfiles.push({
    patientId,
    bloodGroup: 'Unknown',
    allergies: [],
    conditions: [],
    emergencyContacts: []
  });

  res.status(201).json({ user: sanitizeUser(user), healthIdentity });
});

app.get('/api/v1/health-id/:id', (req, res) => {
  const healthIdentity = healthIds.find((item) => item.healthId === req.params.id || item.id === req.params.id);
  if (!healthIdentity) return res.status(404).json({ error: 'Health ID not found' });
  const user = users.find((item) => item.id === healthIdentity.userId);
  res.json({ healthIdentity, user: sanitizeUser(user) });
});

app.post('/api/v1/records/upload', authenticate, authorize('doctor', 'admin'), (req, res) => {
  const { patientId, doctorId, type, data } = req.body;
  if (!patientId || !type || !data) {
    return res.status(400).json({ error: 'patientId, type, and data are required' });
  }
  const record = { id: uuidv4(), patientId, doctorId: doctorId || req.user.id, type, data, attachments: [], timestamp: new Date().toISOString() };
  records.push(record);
  res.status(201).json({ record });
});

app.get('/api/v1/records/:patientId', authenticate, (req, res) => {
  const patientId = req.params.patientId;
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const timeline = records.filter((record) => record.patientId === patientId);
  res.json({ records: timeline });
});

app.post('/api/v1/appointments/book', authenticate, authorize('patient', 'admin'), (req, res) => {
  const { patientId, doctorId, hospitalId, datetime } = req.body;
  if (!patientId || !doctorId || !hospitalId || !datetime) {
    return res.status(400).json({ error: 'patientId, doctorId, hospitalId, and datetime are required' });
  }

  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const appointment = { id: uuidv4(), patientId, doctorId, hospitalId, datetime, status: 'booked', createdAt: new Date().toISOString() };
  appointments.push(appointment);
  res.status(201).json({ appointment });
});

app.get('/api/v1/appointments/:patientId', authenticate, (req, res) => {
  const patientId = req.params.patientId;
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const patientAppointments = appointments.filter((item) => item.patientId === patientId);
  res.json({ appointments: patientAppointments });
});

app.get('/api/v1/doctors', (req, res) => {
  res.json({ doctors });
});

app.get('/api/v1/hospitals', (req, res) => {
  res.json({ hospitals });
});

app.post('/api/v1/prescriptions/create', authenticate, authorize('doctor', 'admin'), (req, res) => {
  const { patientId, doctorId, medications, notes } = req.body;
  if (!patientId || !doctorId || !medications || !Array.isArray(medications) || medications.length === 0) {
    return res.status(400).json({ error: 'patientId, doctorId, and medications are required' });
  }
  const prescription = {
    id: uuidv4(),
    patientId,
    doctorId,
    medications,
    notes: notes || '',
    issuedAt: new Date().toISOString()
  };
  prescriptions.push(prescription);
  res.status(201).json({ prescription });
});

app.get('/api/v1/prescriptions/:patientId', authenticate, (req, res) => {
  const patientId = req.params.patientId;
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const patientPrescriptions = prescriptions.filter((item) => item.patientId === patientId);
  res.json({ prescriptions: patientPrescriptions });
});

app.post('/api/v1/claims/submit', authenticate, authorize('patient', 'admin'), (req, res) => {
  const { patientId, treatmentRef, amount } = req.body;
  if (!patientId || !treatmentRef || !amount) {
    return res.status(400).json({ error: 'patientId, treatmentRef, and amount are required' });
  }
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const claim = {
    id: uuidv4(),
    patientId,
    treatmentRef,
    amount,
    status: 'submitted',
    createdAt: new Date().toISOString()
  };
  claims.push(claim);
  res.status(201).json({ claim });
});

app.get('/api/v1/claims/:patientId', authenticate, (req, res) => {
  const patientId = req.params.patientId;
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const patientClaims = claims.filter((item) => item.patientId === patientId);
  res.json({ claims: patientClaims });
});

app.get('/api/v1/admin/analytics/overview', authenticate, authorize('admin'), (req, res) => {
  res.json({
    totalPatients: users.filter((item) => item.role === 'patient').length,
    totalRecords: records.length,
    totalAppointments: appointments.length,
    totalPrescriptions: prescriptions.length,
    totalClaims: claims.length,
    totalDoctors: doctors.length,
    totalHospitals: hospitals.length
  });
});

app.post('/api/v1/ai/symptom-check', authenticate, (req, res) => {
  const { symptoms } = req.body;
  if (!symptoms || !Array.isArray(symptoms)) {
    return res.status(400).json({ error: 'symptoms array is required' });
  }

  const normalized = symptoms.join(' ').toLowerCase();
  let suggestion = 'See a doctor for evaluation.';
  if (normalized.includes('fever') && normalized.includes('cough')) {
    suggestion = 'Possible viral infection. Recommend testing and physician consultation.';
  } else if (normalized.includes('headache') || normalized.includes('dizzy')) {
    suggestion = 'Monitor symptoms; consult primary care if persistent.';
  }

  res.json({ symptoms, suggestion, urgency: 'moderate' });
});

app.get('/api/v1/emergency-profile/:patientId', authenticate, (req, res) => {
  const profile = emergencyProfiles.find((item) => item.patientId === req.params.patientId);
  if (!profile) return res.status(404).json({ error: 'Emergency profile not found' });
  if (req.user.role === 'patient' && req.user.id !== req.params.patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json({ emergencyProfile: profile });
});

app.get('/api/v1/fhir/Patient/:patientId', authenticate, (req, res) => {
  const patientId = req.params.patientId;
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const user = users.find((item) => item.id === patientId && item.role === 'patient');
  if (!user) {
    return res.status(404).json({ error: 'Patient not found' });
  }
  res.json({
    resourceType: 'Patient',
    id: user.id,
    identifier: [{ system: 'urn:mediid:health-id', value: healthIds.find((item) => item.userId === user.id)?.healthId || '' }],
    name: [{ text: user.name }],
    telecom: [{ system: 'email', value: user.email }, { system: 'phone', value: user.phone }],
    gender: 'unknown',
    birthDate: user.dob
  });
});

app.get('/api/v1/fhir/Observation', authenticate, (req, res) => {
  const patientId = req.query.patient;
  if (!patientId) {
    return res.status(400).json({ error: 'patient query parameter is required' });
  }
  if (req.user.role === 'patient' && req.user.id !== patientId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const patientRecords = records.filter((record) => record.patientId === patientId);
  res.json({
    resourceType: 'Bundle',
    type: 'searchset',
    total: patientRecords.length,
    entry: patientRecords.map((record) => ({
      resource: {
        resourceType: 'Observation',
        id: record.id,
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory' }] }],
        code: { text: record.type },
        subject: { reference: `Patient/${patientId}` },
        effectiveDateTime: record.timestamp,
        valueString: record.data
      }
    }))
  });
});

app.listen(port, () => {
  console.log(`MediID backend listening on http://localhost:${port}`);
});
