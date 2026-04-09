import { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';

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

const SchedulePage = () => {
  const { patients, schedules, selectedPatientId, setSelectedPatientId } = useAppStore((state) => ({
    patients: state.patients,
    schedules: state.schedules,
    selectedPatientId: state.selectedPatientId,
    setSelectedPatientId: state.setSelectedPatientId
  }));

  const selectedPatient = useMemo(
    () => patients.find((item) => item.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const filtered = useMemo(() => {
    if (!selectedPatientId) return [];
    return schedules
      .filter((item) => item.patient_id === selectedPatientId)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [schedules, selectedPatientId]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Medication Schedule</h1>
        <div className="flex gap-2">
          <button className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            Add Prescription
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between">
        <div className="sm:w-72">
          <label htmlFor="patient-select" className="sr-only">Select Patient</label>
          <select
            id="patient-select"
            className="block w-full rounded-md border-0 py-2 pl-3 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white"
            value={selectedPatientId}
            onChange={(event) => setSelectedPatientId(event.target.value)}
          >
            <option value="">Select active patient...</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name} ({patient.dob})
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 sm:mt-0 text-sm text-slate-500">
          Viewing schedule for: <span className="font-semibold text-slate-900">{selectedPatient ? selectedPatient.name : 'None'}</span>
        </div>
      </div>

      {!selectedPatient ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          Please select a patient to view their medication schedule.
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-900 uppercase tracking-wider">Time</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-900 uppercase tracking-wider">Medication</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-900 uppercase tracking-wider">Dosage</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-900 uppercase tracking-wider">Slot</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-900 uppercase tracking-wider">Status</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-sm text-slate-500">
                      No prescriptions found for this patient.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{item.time} ({item.period})</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">{item.medicine_name}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{item.dosage}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">Compartment {item.compartment}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">{getStatusBadge(item.status)}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                        <button className="text-blue-600 hover:text-blue-900 mx-2">Edit</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulePage;
