import { useMemo, useState } from 'react';

const apiBase = 'http://localhost:4000/api/v1';

function App() {
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    governmentId: '',
    dob: '',
    password: ''
  });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [authToken, setAuthToken] = useState('');
  const [user, setUser] = useState(null);
  const [loginMessage, setLoginMessage] = useState('');
  const [healthIdResult, setHealthIdResult] = useState(null);
  const [healthIdQuery, setHealthIdQuery] = useState('');
  const [healthIdInfo, setHealthIdInfo] = useState(null);
  const [recordPatientId, setRecordPatientId] = useState('');
  const [records, setRecords] = useState([]);
  const [recordForm, setRecordForm] = useState({ patientId: '', doctorId: '', type: '', data: '' });
  const [appointmentForm, setAppointmentForm] = useState({ patientId: '', doctorId: '', hospitalId: '', datetime: '' });
  const [appointments, setAppointments] = useState([]);
  const [emergencyPatientId, setEmergencyPatientId] = useState('');
  const [emergencyProfile, setEmergencyProfile] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [doctorList, setDoctorList] = useState([]);
  const [hospitalList, setHospitalList] = useState([]);
  const [prescriptionForm, setPrescriptionForm] = useState({ patientId: '', doctorId: '', medications: '', notes: '' });
  const [prescriptions, setPrescriptions] = useState([]);
  const [claimForm, setClaimForm] = useState({ patientId: '', treatmentRef: '', amount: '' });
  const [claims, setClaims] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [fhirPatient, setFhirPatient] = useState(null);
  const [fhirPatientId, setFhirPatientId] = useState('');
  const [fhirObservations, setFhirObservations] = useState([]);

  const examplePatientId = useMemo(() => user?.role === 'patient' ? user.id : healthIdResult?.user?.id || '', [user, healthIdResult]);

  const getHeaders = (includeAuth = false) => {
    const headers = { 'Content-Type': 'application/json' };
    if (includeAuth && authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return headers;
  };

  const handleRegisterChange = (field) => (event) => {
    setRegisterForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleLoginChange = (field) => (event) => {
    setLoginForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleRecordChange = (field) => (event) => {
    setRecordForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleAppointmentChange = (field) => (event) => {
    setAppointmentForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handlePrescriptionChange = (field) => (event) => {
    setPrescriptionForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleClaimChange = (field) => (event) => {
    setClaimForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const login = async (e) => {
    e.preventDefault();
    setLoginMessage('');

    const resp = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify(loginForm)
    });
    const data = await resp.json();
    if (!resp.ok) {
      setLoginMessage(data.error || 'Login failed');
      setAuthToken('');
      setUser(null);
      return;
    }

    setAuthToken(data.token);
    setUser(data.user);
    setLoginMessage(`Logged in as ${data.user.name}`);
  };

  const logout = async () => {
    if (!authToken) {
      setAuthToken('');
      setUser(null);
      setLoginMessage('Logged out');
      return;
    }

    await fetch(`${apiBase}/auth/logout`, {
      method: 'POST',
      headers: getHeaders(true)
    });
    setAuthToken('');
    setUser(null);
    setLoginMessage('Logged out');
  };

  const registerHealthId = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/health-id/register`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify(registerForm)
    });
    const data = await resp.json();
    setHealthIdResult(data);
  };

  const lookupHealthId = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/health-id/${encodeURIComponent(healthIdQuery)}`);
    const data = await resp.json();
    setHealthIdInfo(data);
  };

  const uploadRecord = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/records/upload`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(recordForm)
    });
    const data = await resp.json();
    if (resp.ok) {
      setRecordForm({ patientId: '', doctorId: '', type: '', data: '' });
    }
    return data;
  };

  const fetchRecords = async (e) => {
    e.preventDefault();
    const patientId = recordPatientId || examplePatientId;
    const resp = await fetch(`${apiBase}/records/${patientId}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setRecords(data.records || []);
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/appointments/book`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(appointmentForm)
    });
    const data = await resp.json();
    if (resp.ok) {
      setAppointmentForm({ patientId: '', doctorId: '', hospitalId: '', datetime: '' });
    }
    return data;
  };

  const fetchAppointments = async () => {
    const patientId = appointmentForm.patientId || examplePatientId;
    if (!patientId) return;
    const resp = await fetch(`${apiBase}/appointments/${patientId}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setAppointments(data.appointments || []);
  };

  const fetchEmergencyProfile = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/emergency-profile/${encodeURIComponent(emergencyPatientId)}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setEmergencyProfile(data.emergencyProfile || null);
  };

  const fetchDoctors = async () => {
    const resp = await fetch(`${apiBase}/doctors`);
    const data = await resp.json();
    setDoctorList(data.doctors || []);
  };

  const fetchHospitals = async () => {
    const resp = await fetch(`${apiBase}/hospitals`);
    const data = await resp.json();
    setHospitalList(data.hospitals || []);
  };

  const createPrescription = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/prescriptions/create`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({
        ...prescriptionForm,
        medications: prescriptionForm.medications.split(',').map((item) => item.trim()).filter(Boolean)
      })
    });
    const data = await resp.json();
    if (resp.ok) {
      setPrescriptionForm({ patientId: '', doctorId: '', medications: '', notes: '' });
    }
    return data;
  };

  const fetchPrescriptions = async (patientId) => {
    const id = patientId || examplePatientId;
    if (!id) return;
    const resp = await fetch(`${apiBase}/prescriptions/${id}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setPrescriptions(data.prescriptions || []);
  };

  const submitClaim = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/claims/submit`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(claimForm)
    });
    const data = await resp.json();
    if (resp.ok) {
      setClaimForm({ patientId: '', treatmentRef: '', amount: '' });
    }
    return data;
  };

  const fetchClaims = async (patientId) => {
    const id = patientId || examplePatientId;
    if (!id) return;
    const resp = await fetch(`${apiBase}/claims/${id}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setClaims(data.claims || []);
  };

  const fetchAnalytics = async () => {
    const resp = await fetch(`${apiBase}/admin/analytics/overview`, { headers: getHeaders(true) });
    const data = await resp.json();
    setAnalytics(data);
  };

  const submitSymptomCheck = async (e) => {
    e.preventDefault();
    const resp = await fetch(`${apiBase}/ai/symptom-check`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ symptoms: symptoms.split(',').map((item) => item.trim()).filter(Boolean) })
    });
    const data = await resp.json();
    setAiResult(data);
  };

  const fetchFhirPatient = async () => {
    const patientId = fhirPatientId || examplePatientId;
    if (!patientId) return;
    const resp = await fetch(`${apiBase}/fhir/Patient/${encodeURIComponent(patientId)}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setFhirPatient(data);
  };

  const fetchFhirObservations = async () => {
    const patientId = fhirPatientId || examplePatientId;
    if (!patientId) return;
    const resp = await fetch(`${apiBase}/fhir/Observation?patient=${encodeURIComponent(patientId)}`, { headers: getHeaders(true) });
    const data = await resp.json();
    setFhirObservations(data.entry?.map((entry) => entry.resource) || []);
  };

  return (
    <div className="app-shell">
      <header>
        <h1>MediID AI</h1>
        <p>AI-powered health ID and EHR MVP.</p>
      </header>

      <section className="card auth-card">
        <h2>Authentication</h2>
        {user ? (
          <div>
            <p>Signed in as <strong>{user.name}</strong> ({user.role})</p>
            <button type="button" onClick={logout}>Logout</button>
          </div>
        ) : (
          <form onSubmit={login}>
            <label>Email</label>
            <input value={loginForm.email} onChange={handleLoginChange('email')} placeholder="user@example.com" type="email" />
            <label>Password</label>
            <input value={loginForm.password} onChange={handleLoginChange('password')} placeholder="password" type="password" />
            <button type="submit">Login</button>
          </form>
        )}
        {loginMessage && <p className="message">{loginMessage}</p>}
      </section>

      <section className="card">
        <h2>Register Health ID</h2>
        <form onSubmit={registerHealthId}>
          <label>Name</label>
          <input value={registerForm.name} onChange={handleRegisterChange('name')} placeholder="Patient name" />
          <label>Email</label>
          <input value={registerForm.email} onChange={handleRegisterChange('email')} placeholder="patient@example.com" type="email" />
          <label>Phone</label>
          <input value={registerForm.phone} onChange={handleRegisterChange('phone')} placeholder="9000000000" />
          <label>Government ID</label>
          <input value={registerForm.governmentId} onChange={handleRegisterChange('governmentId')} placeholder="Aadhaar/SSN/NHS ID" />
          <label>Date of Birth</label>
          <input value={registerForm.dob} onChange={handleRegisterChange('dob')} type="date" />
          <label>Password</label>
          <input value={registerForm.password} onChange={handleRegisterChange('password')} placeholder="Choose a password" type="password" />
          <button type="submit">Create Patient & Health ID</button>
        </form>
        {healthIdResult && (
          <div className="result">
            <p><strong>Patient ID:</strong> {healthIdResult.user?.id}</p>
            <p><strong>Health ID:</strong> {healthIdResult.healthIdentity?.healthId}</p>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Lookup Health ID</h2>
        <form onSubmit={lookupHealthId}>
          <label>Health ID or Record ID</label>
          <input value={healthIdQuery} onChange={(e) => setHealthIdQuery(e.target.value)} placeholder="MEDI-..." />
          <button type="submit">Lookup</button>
        </form>
        {healthIdInfo && (
          <div className="result">
            <p><strong>Name:</strong> {healthIdInfo.user?.name}</p>
            <p><strong>Email:</strong> {healthIdInfo.user?.email}</p>
            <p><strong>Health ID:</strong> {healthIdInfo.healthIdentity?.healthId}</p>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Upload Medical Record</h2>
        <form onSubmit={uploadRecord}>
          <label>Patient ID</label>
          <input value={recordForm.patientId} onChange={handleRecordChange('patientId')} placeholder="Patient ID" />
          <label>Doctor ID</label>
          <input value={recordForm.doctorId} onChange={handleRecordChange('doctorId')} placeholder="Doctor ID" />
          <label>Record Type</label>
          <input value={recordForm.type} onChange={handleRecordChange('type')} placeholder="Diagnosis / Lab / Prescription" />
          <label>Record Data</label>
          <input value={recordForm.data} onChange={handleRecordChange('data')} placeholder="E.g. Blood test result summary" />
          <button type="submit">Upload Record</button>
        </form>
      </section>

      <section className="card">
        <h2>Book Appointment</h2>
        <form onSubmit={bookAppointment}>
          <label>Patient ID</label>
          <input value={appointmentForm.patientId} onChange={handleAppointmentChange('patientId')} placeholder="Patient ID" />
          <label>Doctor ID</label>
          <input value={appointmentForm.doctorId} onChange={handleAppointmentChange('doctorId')} placeholder="Doctor ID" />
          <label>Hospital ID</label>
          <input value={appointmentForm.hospitalId} onChange={handleAppointmentChange('hospitalId')} placeholder="Hospital ID" />
          <label>Date and Time</label>
          <input value={appointmentForm.datetime} onChange={handleAppointmentChange('datetime')} placeholder="YYYY-MM-DDTHH:mm" type="datetime-local" />
          <button type="submit">Book Appointment</button>
        </form>
      </section>

      <section className="card">
        <h2>Patient Timeline</h2>
        <form onSubmit={fetchRecords}>
          <label>Patient ID</label>
          <input value={recordPatientId} onChange={(e) => setRecordPatientId(e.target.value)} placeholder="Enter patient ID" />
          <button type="submit">Load Records</button>
        </form>
        {records.length > 0 && (
          <ul>
            {records.map((record) => (
              <li key={record.id}>{record.timestamp}: {record.type} — {record.data}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Appointments</h2>
        <button onClick={fetchAppointments}>Load Appointments for Patient</button>
        {appointments.length > 0 && (
          <ul>
            {appointments.map((appointment) => (
              <li key={appointment.id}>{appointment.datetime} — {appointment.status}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Health Providers</h2>
        <div className="grid-row">
          <button type="button" onClick={fetchDoctors}>Load Doctors</button>
          <button type="button" onClick={fetchHospitals}>Load Hospitals</button>
        </div>
        {doctorList.length > 0 && (
          <div className="result">
            <h3>Doctors</h3>
            <ul>
              {doctorList.map((doctor) => (
                <li key={doctor.id}>{doctor.name} — {doctor.specialty} ({doctor.hospitalId})</li>
              ))}
            </ul>
          </div>
        )}
        {hospitalList.length > 0 && (
          <div className="result">
            <h3>Hospitals</h3>
            <ul>
              {hospitalList.map((hospital) => (
                <li key={hospital.id}>{hospital.name} — {hospital.location} (Capacity {hospital.capacity})</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Prescriptions</h2>
        <form onSubmit={createPrescription}>
          <label>Patient ID</label>
          <input value={prescriptionForm.patientId} onChange={handlePrescriptionChange('patientId')} placeholder="Patient ID" />
          <label>Doctor ID</label>
          <input value={prescriptionForm.doctorId} onChange={handlePrescriptionChange('doctorId')} placeholder="Doctor ID" />
          <label>Medications</label>
          <input value={prescriptionForm.medications} onChange={handlePrescriptionChange('medications')} placeholder="Paracetamol 500mg, Vitamin D" />
          <label>Notes</label>
          <input value={prescriptionForm.notes} onChange={handlePrescriptionChange('notes')} placeholder="E-prescription notes" />
          <button type="submit">Create Prescription</button>
        </form>
        <button type="button" onClick={() => fetchPrescriptions(prescriptionForm.patientId || examplePatientId)}>
          Load Prescriptions
        </button>
        {prescriptions.length > 0 && (
          <ul>
            {prescriptions.map((item) => (
              <li key={item.id}>{item.issuedAt}: {item.medications.join(', ')} — {item.notes}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Insurance Claims</h2>
        <form onSubmit={submitClaim}>
          <label>Patient ID</label>
          <input value={claimForm.patientId} onChange={handleClaimChange('patientId')} placeholder="Patient ID" />
          <label>Treatment Reference</label>
          <input value={claimForm.treatmentRef} onChange={handleClaimChange('treatmentRef')} placeholder="Treatment/record ref" />
          <label>Amount</label>
          <input value={claimForm.amount} onChange={handleClaimChange('amount')} placeholder="1000" type="number" />
          <button type="submit">Submit Claim</button>
        </form>
        <button type="button" onClick={() => fetchClaims(claimForm.patientId || examplePatientId)}>
          Load Claims
        </button>
        {claims.length > 0 && (
          <ul>
            {claims.map((item) => (
              <li key={item.id}>{item.createdAt}: {item.amount} — {item.status}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Admin Analytics</h2>
        <button type="button" onClick={fetchAnalytics}>Load Overview</button>
        {analytics && (
          <div className="result">
            <p>Total patients: {analytics.totalPatients}</p>
            <p>Total doctors: {analytics.totalDoctors}</p>
            <p>Total hospitals: {analytics.totalHospitals}</p>
            <p>Total records: {analytics.totalRecords}</p>
            <p>Total appointments: {analytics.totalAppointments}</p>
            <p>Total prescriptions: {analytics.totalPrescriptions}</p>
            <p>Total claims: {analytics.totalClaims}</p>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Emergency Profile</h2>
        <form onSubmit={fetchEmergencyProfile}>
          <label>Patient ID</label>
          <input value={emergencyPatientId} onChange={(e) => setEmergencyPatientId(e.target.value)} placeholder="Patient ID" />
          <button type="submit">Fetch Emergency Profile</button>
        </form>
        {emergencyProfile && (
          <div className="result">
            <p><strong>Blood group:</strong> {emergencyProfile.bloodGroup}</p>
            <p><strong>Allergies:</strong> {emergencyProfile.allergies.join(', ') || 'None'}</p>
            <p><strong>Conditions:</strong> {emergencyProfile.conditions.join(', ') || 'None'}</p>
          </div>
        )}
      </section>

      <section className="card">
        <h2>AI Symptom Checker</h2>
        <form onSubmit={submitSymptomCheck}>
          <label>Symptoms (comma-separated)</label>
          <input value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="e.g. fever, cough" />
          <button type="submit">Analyze</button>
        </form>
        {aiResult && (
          <div className="result">
            <p><strong>Suggestion:</strong> {aiResult.suggestion}</p>
            <p><strong>Urgency:</strong> {aiResult.urgency}</p>
          </div>
        )}
      </section>

      <section className="card">
        <h2>FHIR</h2>
        <label>Patient ID</label>
        <input value={fhirPatientId} onChange={(e) => setFhirPatientId(e.target.value)} placeholder="Patient ID" />
        <div className="grid-row">
          <button type="button" onClick={fetchFhirPatient}>Fetch FHIR Patient</button>
          <button type="button" onClick={fetchFhirObservations}>Fetch FHIR Observations</button>
        </div>
        {fhirPatient && (
          <div className="result">
            <p><strong>FHIR Patient ID:</strong> {fhirPatient.id}</p>
            <p><strong>Name:</strong> {fhirPatient.name?.[0]?.text}</p>
            <p><strong>Email:</strong> {fhirPatient.telecom?.find((item) => item.system === 'email')?.value}</p>
          </div>
        )}
        {fhirObservations.length > 0 && (
          <div className="result">
            <h3>Observations</h3>
            <ul>
              {fhirObservations.map((obs) => (
                <li key={obs.id}>{obs.effectiveDateTime}: {obs.code?.text} — {obs.valueString}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
