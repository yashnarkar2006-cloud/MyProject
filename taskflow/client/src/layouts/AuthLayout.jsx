import { Outlet } from 'react-router-dom';
import { CheckCheck, Bell, Users, CalendarDays } from 'lucide-react';

const FEATURES = [
  { icon: Users, text: 'Assign work to the right teammate' },
  { icon: Bell, text: 'Automatic deadline reminders' },
  { icon: CalendarDays, text: 'See every deadline on one calendar' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <CheckCheck size={22} />
          </span>
          <span className="text-xl font-bold">TaskFlow</span>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">Get your team's work done, on time.</h2>
          <ul className="mt-8 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/90">
                <span className="rounded-lg bg-white/15 p-2">
                  <Icon size={18} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/60">© {new Date().getFullYear()} TaskFlow</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fadeUp">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
