import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';

const periodOrder = ['morning', 'afternoon', 'night'];

const getStatusBadge = (status) => {
  switch (status) {
    case 'taken':
      return <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Taken</span>;
    case 'missed':
      return <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10">Missed</span>;
    case 'upcoming':
    case 'pending':
    default:
      return <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">Upcoming</span>;
  }
};

const DashboardPage = () => {
  const { patients, schedules, selectedPatientId, setSelectedPatientId, device } = useAppStore((state) => ({
    patients: state.patients,
    schedules: state.schedules,
    selectedPatientId: state.selectedPatientId,
    setSelectedPatientId: state.setSelectedPatientId,
    device: state.device
  }));

  const selectedPatient = useMemo(
    () => patients.find((item) => item.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const filtered = useMemo(() => {
    if (!selectedPatientId) return [];
    return schedules.filter((item) => item.patient_id === selectedPatientId);
  }, [schedules, selectedPatientId]);

  const grouped = useMemo(() => {
    return periodOrder.map((period) => ({
      period,
      items: filtered
        .filter((item) => item.period === period)
        .sort((a, b) => a.time.localeCompare(b.time))
    }));
  }, [filtered]);

  const stats = useMemo(() => {
    const taken = filtered.filter((item) => item.status === 'taken').length;
    const total = filtered.length;
    const adherence = total ? Math.round((taken / total) * 100) : 0;
    const pillsRemaining = filtered.reduce((sum, item) => sum + Number(item.pills_remaining || 0), 0);
    return { adherence, pillsRemaining };
  }, [filtered]);

  const alerts = useMemo(() => {
    const missed = filtered
      .filter((item) => item.status === 'missed')
      .map((item) => `Missed dose: ${item.medicine_name} at ${item.time}`);

    const lowPills = filtered
      .filter((item) => Number(item.pills_remaining || 0) <= 5)
      .map((item) => `Refill warning: ${item.medicine_name} low in slot ${item.compartment}`);

    return [...missed, ...lowPills, 'Environment alert: Humidity check required'];
  }, [filtered]);

  return (
    <div className="flex flex-col gap-6 transition-opacity">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Patient Monitor</h1>
        <div className="sm:w-72">
          <select
            className="block w-full rounded-md border-0 py-2 pl-3 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white"
            value={selectedPatientId}
            onChange={(event) => setSelectedPatientId(event.target.value)}
          >
            <option value="">Select active patient...</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedPatient ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No patient selected. Please select a patient from the dropdown above.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-900">Daily Timeline &mdash; {selectedPatient.name}</h2>
              </div>
              <div className="p-0">
                {grouped.map((group) => (
                  <div key={group.period} className="border-b border-slate-100 last:border-0 p-4">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">{group.period}</h3>
                    {group.items.length === 0 ? (
                      <p className="text-sm text-slate-400">No scheduled medications.</p>
                    ) : (
                      <ul className="space-y-3">
                        {group.items.map((item) => (
                          <li key={item.id} className="flex items-center justify-between rounded-md bg-white px-4 py-3 border border-slate-200 shadow-sm">
                            <div>
                              <p className="text-sm font-medium text-slate-900">{item.medicine_name}</p>
                              <p className="text-xs text-slate-500 mt-0.5">Time: {item.time} &middot; Slot {item.compartment}</p>
                            </div>
                            <div>{getStatusBadge(item.status)}</div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Clinical Alerts</h3>
              </div>
              <div className="p-4">
                {alerts.length === 0 ? (
                  <p className="text-sm text-slate-500">No active alerts.</p>
                ) : (
                  <ul className="space-y-2">
                    {alerts.map((entry, index) => (
                      <li key={`${entry}-${index}`} className="flex items-start gap-2 text-sm text-slate-700 bg-red-50/50 p-2 rounded border border-red-100">
                        <div className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-500"></div>
                        {entry}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Key Metrics</h3>
              </div>
              <div className="p-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Adherence</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{stats.adherence}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Pills Remaining</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{stats.pillsRemaining}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Hardware Status</h3>
              </div>
              <div className="p-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-100 pb-3">
                  <span className="text-slate-500">Connection</span>
                  <span className={`font-semibold ${device.online ? 'text-green-600' : 'text-red-600'}`}>
                    {device.online ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-slate-500">Lid Sensor</span>
                  <span className="font-semibold text-slate-900">{device.lid_state === 'open' ? 'Open' : 'Closed'}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default DashboardPage;
