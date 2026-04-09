import { useEffect, useMemo, useState } from 'react';

const API = 'http://localhost:4000';

const toTime = (date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const request = async (path, options = {}) => {
  const response = await fetch(`${API}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
};

const App = () => {
  const [now, setNow] = useState(new Date());
  const [patients, setPatients] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [who, setWho] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    try {
      const [patientData, scheduleData] = await Promise.all([
        request('/patients'),
        request('/schedules')
      ]);
      setPatients(patientData);
      setSchedules(scheduleData);

      if (!selectedPatient && patientData[0]?.id) {
        setSelectedPatient(patientData[0].id);
      }

      await request('/device', {
        method: 'PUT',
        body: JSON.stringify({ online: true })
      });
    } catch (err) {
      setError(err.message || 'Unable to sync device');
    }
  };

  useEffect(() => {
    refresh();
    const tick = setInterval(() => setNow(new Date()), 1000);
    const poll = setInterval(refresh, 1500);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
    };
  }, []);

  const dueSchedules = useMemo(() => {
    const hhmm = toTime(now);
    return schedules.filter((item) => item.time === hhmm && item.status !== 'taken' && item.status !== 'missed');
  }, [schedules, now]);

  const activeSchedule = dueSchedules[0] || null;

  const patientName = useMemo(() => {
    const selected = patients.find((item) => item.id === selectedPatient);
    return selected?.name || who.trim() || 'Unknown';
  }, [patients, selectedPatient, who]);

  const submit = async (status) => {
    if (!activeSchedule) {
      setError('No active medicine alert currently.');
      return;
    }

    if (!selectedPatient && !who.trim()) {
      setError('Select patient name or type who is taking.');
      return;
    }

    setError('');
    setBusy(true);

    const patientId = selectedPatient || activeSchedule.patient_id;

    try {
      await request(`/schedules/${activeSchedule.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          lid_state: status === 'taken' ? 'open' : 'closed'
        })
      });

      await request('/logs', {
        method: 'POST',
        body: JSON.stringify({
          schedule_id: activeSchedule.id,
          patient_id: patientId,
          event: status === 'taken' ? 'taken' : 'missed',
          details: `${patientName} marked ${activeSchedule.medicine_name} as ${status}`
        })
      });

      await refresh();
    } catch (err) {
      setError(err.message || 'Failed to submit action');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-2xl p-6">
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">SmartDose Device Simulation</h1>
        <p className="mt-2 text-sm text-gray-600">Current time: {now.toLocaleTimeString()}</p>

        <div className="mt-4 rounded-lg bg-gray-100 p-3 text-sm">
          Patient: {patients.find((item) => item.id === selectedPatient)?.name || 'No patient selected'}
        </div>

        <div className="mt-4 rounded-lg border p-4">
          {activeSchedule ? (
            <>
              <p className="font-semibold">Medicine ready for {patientName}</p>
              <p className="text-sm text-gray-700">
                Take medicine from Slot {activeSchedule.compartment} ({activeSchedule.medicine_name})
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-600">No medicine alert right now.</p>
          )}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Select patient name</label>
            <select
              className="w-full rounded-md border px-3 py-2"
              value={selectedPatient}
              onChange={(event) => setSelectedPatient(event.target.value)}
            >
              <option value="">Choose patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Who is taking?</label>
            <input
              className="w-full rounded-md border px-3 py-2"
              value={who}
              onChange={(event) => setWho(event.target.value)}
              placeholder="Optional name"
            />
          </div>
        </div>

        {error ? <p className="mt-3 text-sm font-medium text-red-600">{error}</p> : null}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => submit('taken')}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            Medicine Taken
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => submit('missed')}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            Medicine Not Taken
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
