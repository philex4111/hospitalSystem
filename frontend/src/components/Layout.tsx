import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import {
  Menu,
  X,
  LogOut,
  Home,
  Users,
  Calendar,
  Settings,
  Stethoscope,
  Bell,
  Search,
  ChevronDown,
  Sun,
  Moon,
  Building2,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  feature: string | null;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'appointment' | 'lab' | 'inventory';
}

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home, feature: null },
  { path: '/patients', label: 'Patients', icon: Users, feature: 'doctorBooking' },
  { path: '/doctors', label: 'Doctors', icon: Stethoscope, feature: 'doctorBooking' },
  { path: '/appointments', label: 'Appointments', icon: Calendar, feature: 'doctorBooking' },
  { path: '/settings', label: 'Settings', icon: Settings, feature: null },
] as const;

const mockNotifications = [
  {
    id: 1,
    title: 'New Appointment',
    message: 'Dr. Smith scheduled for John Doe at 2:00 PM',
    time: '5 min ago',
    read: false,
    type: 'appointment' as const,
  },
  {
    id: 2,
    title: 'Lab Result Ready',
    message: 'Blood work results for Jane Smith are available',
    time: '1 hour ago',
    read: false,
    type: 'lab' as const,
  },
  {
    id: 3,
    title: 'Low Inventory Alert',
    message: 'Paracetamol stock below threshold (15 units remaining)',
    time: '3 hours ago',
    read: true,
    type: 'inventory' as const,
  },
];

function NotificationItem({ notification }: { notification: typeof mockNotifications[0] }) {
  const iconClass = `w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
    notification.type === 'appointment'
      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
      : notification.type === 'lab'
      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
      : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
  }`;

  let Icon: React.ComponentType<{ className?: string }> = Calendar;
  if (notification.type === 'lab') Icon = Shield;
  else if (notification.type === 'inventory') Icon = Building2;

  return (
    <button
      key={notification.id}
      className={`w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
        !notification.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={iconClass}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${!notification.read ? 'font-semibold' : ''} text-gray-900 dark:text-white`}>
            {notification.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
            {notification.message}
          </p>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
            {notification.time}
          </p>
        </div>
        {!notification.read && (
          <span className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
        )}
      </div>
    </button>
  );
}

function NotificationListComponent({
  notifications,
  unreadCount,
}: {
  notifications: typeof mockNotifications;
  unreadCount: number;
}) {
  return (
    <div className="max-h-96 overflow-y-auto">
      {notifications.length === 0 ? (
        <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
          No notifications
        </div>
      ) : (
        notifications.map((n) => (
          <button
            key={n.id}
            className={`w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
              !n.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  n.type === 'appointment'
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : n.type === 'lab'
                    ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                    : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                }`}
              >
                {n.type === 'appointment' && <Calendar className="w-4 h-4" />}
                {n.type === 'lab' && <Shield className="w-4 h-4" />}
                {n.type === 'inventory' && <Building2 className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${!n.read ? 'font-semibold' : ''} text-gray-900 dark:text-white`}>
                  {n.title}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                  {n.message}
                </p>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                  {n.time}
                </p>
              </div>
              {!n.read && (
                <span className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
              )}
            </div>
          </button>
        ))
      )}
      <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
        <button className="w-full text-sm text-primary-600 dark:text-primary-400 hover:underline">
          View all notifications
        </button>
      </div>
    </div>
  );
}

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home, feature: null },
  { path: '/patients', label: 'Patients', icon: Users, feature: 'doctorBooking' },
  { path: '/doctors', label: 'Doctors', icon: Stethoscope, feature: 'doctorBooking' },
  { path: '/appointments', label: 'Appointments', icon: Calendar, feature: 'doctorBooking' },
  { path: '/settings', label: 'Settings', icon: Settings, feature: null },
] as const;

const mockNotifications = [
  {
    id: 1,
    title: 'New Appointment',
    message: 'Dr. Smith scheduled for John Doe at 2:00 PM',
    time: '5 min ago',
    read: false,
    type: 'appointment' as const,
  },
  {
    id: 2,
    title: 'Lab Result Ready',
    message: 'Blood work results for Jane Smith are available',
    time: '1 hour ago',
    read: false,
    type: 'lab' as const,
  },
  {
    id: 3,
    title: 'Low Inventory Alert',
    message: 'Paracetamol stock below threshold (15 units remaining)',
    time: '3 hours ago',
    read: true,
    type: 'inventory' as const,
  },
];

function getInitials(name?: string): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  const { user, logout } = useAuth();
  const { config, features, tenantId } = useTenant();
  const navigate = useNavigate();
  const location = useLocation();

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) {
      setDarkMode(saved === 'true');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handleDarkModeChange = (e: MediaQueryListEvent) => {
      if (localStorage.getItem('darkMode') === null) {
        setDarkMode(e.matches);
      }
    };
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', handleDarkModeChange);
    return () => mediaQuery.removeEventListener('change', handleDarkModeChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  const filteredNavItems = navItems.filter((item) =>
    item.feature ? features?.[item.feature as keyof typeof features] : true
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', String(newMode));
    document.documentElement.classList.toggle('dark', newMode);
  };

  const formatTime = (date: Date) => format(date, 'h:mm a');
  const formatDate = (date: Date) => format(date, 'EEEE, MMMM d, yyyy');

  const unreadCount = mockNotifications.filter((n) => !n.read).length;

  const sidebarClass = `
    fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-xl
    transform transition-transform duration-300 ease-in-out lg:translate-x-0
    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
    flex flex-col h-full
  `.replace(/\s+/g, ' ').trim();

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 ${darkMode ? 'dark' : ''}`}>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={sidebarClass} aria-label="Main navigation">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center shadow-lg">
                <Building2 className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                  {config?.hospitalName || 'Hospital CMS'}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate capitalize">
                  {tenantId} Hospital
                </p>
              </div>
            </div>
            <button
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main menu">
            {filteredNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }: { isActive: boolean }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white'
                  }
                  focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800
                `}
                onClick={() => setSidebarOpen(false)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span
                  className={`flex-shrink-0 w-5 h-5 ${
                    item.path === location.pathname
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-400 dark:text-gray-500'
                  }`}
                  aria-hidden="true"
                >
                  <item.icon />
                </span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}

            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="px-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Features
              </p>
              <div className="px-3 space-y-2">
                {[
                  { key: 'doctorBooking', label: 'Doctor Booking', icon: Stethoscope },
                  { key: 'patientPortal', label: 'Patient Portal', icon: Users },
                  { key: 'pharmacy', label: 'Pharmacy', icon: Shield },
                ].map((feat) => (
                  <div
                    key={feat.key}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs ${
                      features?.[feat.key as keyof typeof features]
                        ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                        : 'bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    <feat.icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">{feat.label}</span>
                    <span
                      className={`ml-auto w-2 h-2 rounded-full ${
                        features?.[feat.key as keyof typeof features]
                          ? 'bg-green-500'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            </div>
          </nav>

          <div className="p-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold text-sm">
                  {getInitials(user?.fullName || user?.username)}
                </div>
                {user?.role === 'ADMIN' && (
                  <span
                    className="absolute -bottom-1 -right-1 w-4 h-4 bg-yellow-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold"
                    aria-label="Administrator"
                  >
                    ★
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user?.fullName || user?.username || 'User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {user?.role?.toLowerCase() || 'staff'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <button
                className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6" />
              </button>

              <div className="relative w-full max-w-md hidden sm:block" ref={searchRef}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search patients, doctors, appointments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-gray-800 transition-all"
                  aria-label="Global search"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    aria-label="Clear search"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                  aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                  aria-expanded={notificationsOpen}
                  aria-haspopup="true"
                >
                  <Bell className="w-5 h-5" aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 animate-slide-down z-50">
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                      {unreadCount > 0 && (
                        <button className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
                          Mark all read
                        </button>
                      )}
                    </div>
                    <NotificationListComponent notifications={mockNotifications} unreadCount={unreadCount} />
                  </div>
                )}
              </div>

              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                  aria-label="User menu"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold text-sm">
                    {getInitials(user?.fullName || user?.username)}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-[120px]">
                    {user?.fullName || user?.username}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 animate-slide-down z-50">
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {user?.fullName || user?.username}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize mt-0.5">
                        {user?.role?.toLowerCase() || 'staff'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">
                        {tenantId}
                      </p>
                    </div>
                    <nav className="py-1" aria-label="User menu options">
                      <a
                        href="/settings"
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </a>
                      <a
                        href="#"
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <HelpCircle className="w-4 h-4" />
                        Help & Support
                      </a>
                      <a
                        href="#"
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <Shield className="w-4 h-4" />
                        Privacy & Security
                      </a>
                    </nav>
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <nav className="mb-6 flex items-center gap-2 text-sm" aria-label="Breadcrumb">
            <NavLink
              to="/"
              className="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
            {location.pathname !== '/' && (
              <>
                <ChevronDown className="w-4 h-4 text-gray-400" aria-hidden="true" />
                <span className="text-gray-500 dark:text-gray-400 capitalize">
                  {location.pathname.split('/')[1] || 'Dashboard'}
                </span>
              </>
            )}
          </nav>

          <div className="mb-6 flex items-center justify-between">
            <div className="hidden sm:block">
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {formatDate(currentTime)}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatTime(currentTime)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />
                Online
              </span>
            </div>
          </div>

          <Outlet />
        </main>

        <footer className="border-t border-gray-200 dark:border-gray-700 py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
            <p>© 2024 {config?.hospitalName || 'Hospital Management System'}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span>v1.0.0</span>
              <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Terms</a>
              <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Support</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function getInitials(name?: string): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}