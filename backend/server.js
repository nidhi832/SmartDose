import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const PORT = 4000;
const MISSED_TIMEOUT_MINUTES = 2;

const app = express();
app.use(cors());
app.use(express.json());

const timeNow = () => new Date();
const toDateKey = (date) => date.toISOString().slice(0, 10);
const toTimeKey = (date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const readDb = async () => {
  const raw = await fs.readFile(dbPath, 'utf-8');
  return JSON.parse(raw);
};

const writeDb = async (data) => {
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
};

const normalizeStatus = (status) => {
  if (!status) return 'pending';
  const value = String(status).toLowerCase();
  if (value === 'pending') return 'pending';
  if (value === 'upcoming') return 'upcoming';
  if (value === 'taken') return 'taken';
  if (value === 'missed') return 'missed';
  return 'pending';
};

const validateTime = (time) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

const appendLog = (db, log) => {
  db.logs.push({ id: nanoid(8), created_at: timeNow().toISOString(), ...log });
};

const findPatient = (db, id) => db.patients.find((p) => p.id === id);

const runSchedulerTick = async () => {
  const db = await readDb();
  const now = timeNow();
  const todayKey = toDateKey(now);
  const hhmm = toTimeKey(now);

  if (!db.meta) db.meta = {};
  if (db.meta.last_reset_date !== todayKey) {
    db.schedules = db.schedules.map((schedule) => ({
      ...schedule,
      status: 'pending',
      last_triggered_date: null,
      last_triggered_at: null
    }));
    db.meta.last_reset_date = todayKey;
  }

  for (const schedule of db.schedules) {
    if (schedule.time === hhmm && schedule.last_triggered_date !== todayKey) {
      schedule.status = 'upcoming';
      schedule.last_triggered_date = todayKey;
      schedule.last_triggered_at = now.toISOString();
    }

    const triggeredAt = schedule.last_triggered_at ? new Date(schedule.last_triggered_at) : null;
    if (
      schedule.status === 'upcoming' &&
      triggeredAt &&
      now.getTime() - triggeredAt.getTime() >= MISSED_TIMEOUT_MINUTES * 60 * 1000
    ) {
      schedule.status = 'missed';

      const alreadyLogged = db.logs.some(
        (log) =>
          log.schedule_id === schedule.id &&
          log.event === 'auto_missed' &&
          toDateKey(new Date(log.created_at)) === todayKey
      );

      if (!alreadyLogged) {
        appendLog(db, {
          event: 'auto_missed',
          schedule_id: schedule.id,
          patient_id: schedule.patient_id,
          details: `${schedule.medicine_name} was not taken in time`
        });
      }
    }
  }

  db.device = {
    ...(db.device || {}),
    online: true,
    last_seen: now.toISOString(),
    lid_state: db.device?.lid_state || 'closed'
  };

  await writeDb(db);
};

setInterval(() => {
  runSchedulerTick().catch((err) => {
    console.error('Scheduler tick failed:', err);
  });
}, 1000);

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const db = await readDb();

  const caregiver = db.caregivers.find(
    (item) => item.email === String(email || '').trim() && item.password === String(password || '')
  );

  if (!caregiver) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  return res.json({
    caregiver: {
      id: caregiver.id,
      email: caregiver.email
    }
  });
});

app.post('/auth/register', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  if (password.length < 4) {
    return res.status(400).json({ message: 'Password must be at least 4 characters' });
  }

  const db = await readDb();
  const exists = db.caregivers.some((item) => item.email.toLowerCase() === email);
  if (exists) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const caregiver = {
    id: nanoid(8),
    email,
    password
  };

  db.caregivers.push(caregiver);
  await writeDb(db);

  return res.status(201).json({
    caregiver: {
      id: caregiver.id,
      email: caregiver.email
    }
  });
});

app.get('/caregivers', async (_req, res) => {
  const db = await readDb();
  const caregivers = db.caregivers.map(({ password, ...rest }) => rest);
  res.json(caregivers);
});

app.get('/patients', async (_req, res) => {
  const db = await readDb();
  res.json(db.patients);
});

app.post('/patients', async (req, res) => {
  const { name } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ message: 'Patient name is required' });
  }

  const db = await readDb();
  const patient = { id: nanoid(8), name: String(name).trim() };
  db.patients.push(patient);
  await writeDb(db);
  res.status(201).json(patient);
});

app.delete('/patients/:id', async (req, res) => {
  const { id } = req.params;
  const db = await readDb();
  const before = db.patients.length;

  db.patients = db.patients.filter((item) => item.id !== id);
  db.schedules = db.schedules.filter((item) => item.patient_id !== id);

  if (db.patients.length === before) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  await writeDb(db);
  res.json({ ok: true });
});

app.get('/schedules', async (req, res) => {
  const db = await readDb();
  const patientId = req.query.patient_id;

  if (patientId) {
    return res.json(db.schedules.filter((item) => item.patient_id === patientId));
  }

  return res.json(db.schedules);
});

app.post('/schedules', async (req, res) => {
  const { patient_id, medicine_name, time, period, compartment, dosage } = req.body || {};

  if (!patient_id || !medicine_name || !time || !period || !compartment || !dosage) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (!validateTime(String(time))) {
    return res.status(400).json({ message: 'Time must be in HH:MM format' });
  }

  const periodSafe = String(period).toLowerCase();
  if (!['morning', 'afternoon', 'night'].includes(periodSafe)) {
    return res.status(400).json({ message: 'Period must be morning, afternoon, or night' });
  }

  const compartmentNum = Number(compartment);
  if (!Number.isInteger(compartmentNum) || compartmentNum < 1 || compartmentNum > 8) {
    return res.status(400).json({ message: 'Compartment must be from 1 to 8' });
  }

  const dosageNum = Number(dosage);
  if (!Number.isInteger(dosageNum) || dosageNum <= 0) {
    return res.status(400).json({ message: 'Dosage must be a positive integer' });
  }

  const db = await readDb();
  if (!findPatient(db, patient_id)) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  const schedule = {
    id: nanoid(8),
    patient_id,
    medicine_name: String(medicine_name).trim(),
    time: String(time),
    period: periodSafe,
    compartment: compartmentNum,
    dosage: dosageNum,
    status: 'pending',
    pills_remaining: 30,
    last_triggered_date: null,
    last_triggered_at: null
  };

  db.schedules.push(schedule);
  await writeDb(db);
  res.status(201).json(schedule);
});

app.put('/schedules/:id', async (req, res) => {
  const { id } = req.params;
  const db = await readDb();
  const schedule = db.schedules.find((item) => item.id === id);

  if (!schedule) {
    return res.status(404).json({ message: 'Schedule not found' });
  }

  const nextStatus = normalizeStatus(req.body?.status || schedule.status);
  schedule.status = nextStatus;

  if (nextStatus === 'taken') {
    const nextPills = Number(schedule.pills_remaining || 0) - Number(schedule.dosage || 1);
    schedule.pills_remaining = Math.max(0, nextPills);
  }

  if (req.body?.lid_state) {
    db.device = {
      ...(db.device || {}),
      lid_state: String(req.body.lid_state)
    };
  }

  await writeDb(db);
  res.json(schedule);
});

app.get('/logs', async (_req, res) => {
  const db = await readDb();
  res.json(db.logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

app.post('/logs', async (req, res) => {
  const { schedule_id, patient_id, event, details } = req.body || {};
  if (!schedule_id || !patient_id || !event) {
    return res.status(400).json({ message: 'schedule_id, patient_id and event are required' });
  }

  const db = await readDb();
  appendLog(db, {
    schedule_id,
    patient_id,
    event,
    details: details || ''
  });
  await writeDb(db);

  res.status(201).json({ ok: true });
});

app.get('/device', async (_req, res) => {
  const db = await readDb();
  res.json(db.device || { online: false, lid_state: 'closed', last_seen: null });
});

app.put('/device', async (req, res) => {
  const db = await readDb();
  db.device = {
    ...(db.device || {}),
    ...(req.body || {}),
    last_seen: timeNow().toISOString()
  };
  await writeDb(db);
  res.json(db.device);
});

app.listen(PORT, async () => {
  await runSchedulerTick();
  console.log(`SmartDose backend running on http://localhost:${PORT}`);
});
