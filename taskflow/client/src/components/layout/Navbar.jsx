import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../common/Avatar';
import NotificationDropdown from '../notifications/NotificationDropdown';

export default function Navbar({ onMenu }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/tasks?search=${encodeURIComponent(q)}` : '/tasks');
    setQuery('');
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-100 bg-white/80 px-4 backdrop-blur-md dark:border-night-700 dark:bg-night-800/80 sm:px-6">
      <button className="btn-ghost !p-2.5 lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>

      <form onSubmit={onSearch} role="search" className="relative hidden max-w-md flex-1 sm:block">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input !pl-10"
          placeholder="Search tasks and press Enter"
          aria-label="Search tasks"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <button className="btn-ghost !p-2.5" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <NotificationDropdown />
        <div className="ml-2 flex items-center gap-2.5 border-l border-slate-100 pl-3 dark:border-night-700">
          <Avatar name={user?.name} src={user?.profileImage} />
          <div className="hidden leading-tight md:block">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs capitalize text-slate-400">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
