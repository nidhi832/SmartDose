import { useAppStore } from '../store/useAppStore';

const ProfilePage = () => {
  const user = useAppStore((state) => state.user);
  const logout = useAppStore((state) => state.logout);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Caregiver Profile</h1>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden max-w-2xl">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-5 sm:px-6 flex justify-between items-center">
          <div>
            <h3 className="text-base font-semibold leading-6 text-slate-900">Account Information</h3>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">Personal details and application access.</p>
          </div>
          <button
            onClick={logout}
            className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
        <div className="px-4 py-5 sm:p-0">
          <dl className="sm:divide-y sm:divide-slate-200">
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-slate-500">Full name</dt>
              <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0">{user?.name || 'Dr. Smith (Demo)'}</dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-t border-slate-100">
              <dt className="text-sm font-medium text-slate-500">Email address</dt>
              <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0">{user?.email || 'admin@hospital.org'}</dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-t border-slate-100">
              <dt className="text-sm font-medium text-slate-500">Role</dt>
              <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0 capitalize">{user?.role || 'Clinician'}</dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-t border-slate-100">
              <dt className="text-sm font-medium text-slate-500">Department</dt>
              <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0">General Medicine</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden max-w-2xl mt-4">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-5 sm:px-6">
          <h3 className="text-base font-semibold leading-6 text-slate-900">System Information</h3>
        </div>
        <div className="px-4 py-5 sm:p-0">
          <dl className="sm:divide-y sm:divide-slate-200">
             <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-slate-500">SmartDose Version</dt>
              <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0">v2.1.0-enterprise</dd>
            </div>
          </dl>
        </div>
      </div>

    </div>
  );
};

export default ProfilePage;
