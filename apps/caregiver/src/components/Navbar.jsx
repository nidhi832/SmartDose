import { NavLink, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';

const HospitalLogo = () => (
  <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 11h-5V6h-4v5H5v4h5v5h4v-5h5v-4z" />
  </svg>
);

const Navbar = () => {
  const navigate = useNavigate();
  const schedules = useAppStore((state) => state.schedules);
  const logout = useAppStore((state) => state.logout);
  const caregiver = useAppStore((state) => state.caregiver);

  const counts = useMemo(() => {
    const taken = schedules.filter((item) => item.status === 'taken').length;
    const missed = schedules.filter((item) => item.status === 'missed').length;
    return { taken, missed };
  }, [schedules]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" style={{ height: '64px' }}>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2.5">
            <HospitalLogo />
            <span className="text-lg font-bold tracking-tight text-slate-900">SmartDose Clinical</span>
          </div>
          <nav className="hidden md:flex gap-1">
            {[
              { to: '/dashboard', label: 'Monitor' },
              { to: '/schedule', label: 'Scheduling' },
              { to: '/profile', label: 'Patients' }
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive ? 'bg-slate-100 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="flex items-center gap-4 border-r border-slate-200 pr-4">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <span className="text-slate-600">Taken: <span className="text-slate-900">{counts.taken}</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-red-500"></div>
              <span className="text-slate-600">Missed: <span className="text-slate-900">{counts.missed}</span></span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:block text-slate-500">{caregiver?.email}</span>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
      <div className="flex border-t border-slate-100 bg-slate-50 px-4 py-2 md:hidden overflow-x-auto gap-2">
        {[
          { to: '/dashboard', label: 'Monitor' },
          { to: '/schedule', label: 'Scheduling' },
          { to: '/profile', label: 'Patients' }
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                isActive ? 'bg-white shadow-sm border border-slate-200 text-blue-700' : 'text-slate-600'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </header>
  );
};
export default Navbar;
