import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  LayoutDashboard,
  ShoppingBag,
  Warehouse,
  Receipt,
  CookingPot,
  Users,
  CreditCard,
  Truck,
  CalendarDays,
  TrendingUp,
  Bell,
  LogOut,
  Building,
  Menu,
  X,
  Trash2
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll every 30 seconds for live stock / due updates
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['OWNER', 'MANAGER'] },
    { name: 'POS (Sales)', path: '/sales', icon: ShoppingBag, roles: ['OWNER', 'MANAGER', 'CASHIER'] },
    { name: 'Inventory', path: '/inventory', icon: Warehouse, roles: ['OWNER', 'MANAGER'] },
    { name: 'Expenses', path: '/expenses', icon: Receipt, roles: ['OWNER', 'MANAGER'] },
    { name: 'Recipe Builder', path: '/recipes', icon: CookingPot, roles: ['OWNER'] },
    { name: 'Production Plan', path: '/production', icon: CalendarDays, roles: ['OWNER', 'MANAGER'] },
    { name: 'Waste Tracker', path: '/waste', icon: Trash2, roles: ['OWNER', 'MANAGER', 'CASHIER'] },
    { name: 'Staff & Payroll', path: '/employees', icon: Users, roles: ['OWNER', 'MANAGER'] },
    { name: 'Customer Credit', path: '/customers', icon: CreditCard, roles: ['OWNER', 'MANAGER', 'CASHIER'] },
    { name: 'Vendor Ledger', path: '/vendors', icon: Truck, roles: ['OWNER', 'MANAGER'] },
    { name: 'AI Insights', path: '/ai', icon: TrendingUp, roles: ['OWNER'] },
    { name: 'Multi-Branch', path: '/branches', icon: Building, roles: ['OWNER'] },
  ];

  const allowedItems = menuItems.filter(item => item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[#1f2833]/90 border-r border-[#45f3ff]/20 backdrop-blur-md sticky top-0 h-screen p-4 justify-between z-20">
        <div>
          {/* Logo Title */}
          <div className="flex items-center gap-3 px-2 py-4 mb-6 border-b border-[#45f3ff]/10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] flex items-center justify-center text-[#0b0c10] font-black text-xl shadow-lg shadow-[#66fcf1]/20">
              G
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-white block">GogaTrack</span>
              <span className="text-[10px] text-[#66fcf1] uppercase tracking-widest font-semibold font-mono">SaaS Engine</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
            {allowedItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-[#66fcf1]/10 to-[#66fcf1]/5 text-white border-l-4 border-[#66fcf1] pl-2 shadow-[#66fcf1]/5 shadow-inner'
                      : 'hover:bg-[#1f2833] hover:text-[#66fcf1] border-l-4 border-transparent'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-[#66fcf1]' : ''}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card at Bottom */}
        <div className="border-t border-[#45f3ff]/10 pt-4 mt-4">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-[#1f2833] border border-[#66fcf1]/30 flex items-center justify-center font-bold text-[#66fcf1]">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <span className="block text-sm font-bold text-white truncate">{user?.username}</span>
              <span className="block text-[10px] bg-[#66fcf1]/10 text-[#66fcf1] px-1.5 py-0.5 rounded w-max mt-0.5 font-semibold uppercase">{user?.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px]" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Top Navbar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-[#1f2833]/90 border-b border-[#45f3ff]/20 sticky top-0 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white hover:text-[#66fcf1]">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-extrabold text-lg text-white">GogaTrack</span>
        </div>
        <div className="flex items-center gap-3 relative">
          <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-1.5 rounded-full hover:bg-slate-800 text-white">
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-bold flex items-center justify-center text-white">
                {notifications.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <nav className="relative flex flex-col w-64 max-w-xs bg-[#1f2833] border-r border-[#45f3ff]/20 p-4 justify-between h-full z-50 animate-slide-right">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700">
                <span className="font-bold text-white text-lg">Menu</span>
                <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-1">
                {allowedItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-[#66fcf1]/10 text-white border-l-4 border-[#66fcf1]'
                          : 'hover:bg-slate-800 hover:text-[#66fcf1]'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-[#1f2833] border border-[#66fcf1]/30 flex items-center justify-center font-bold text-[#66fcf1]">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="block text-sm font-bold text-white">{user?.username}</span>
                  <span className="block text-[10px] text-slate-400 uppercase">{user?.role}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-[18px] h-[18px]" />
                Logout
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-between px-6 py-4 bg-[#1f2833]/40 border-b border-[#45f3ff]/10 backdrop-blur-md z-10 sticky top-0">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-[#66fcf1]" />
            <span className="text-sm font-bold text-white tracking-wide">{user?.branchName || 'No Branch Selected'}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg bg-[#1f2833] hover:bg-[#1f2833]/80 border border-[#66fcf1]/10 text-white transition-colors"
              >
                <Bell className="w-4 h-4 text-[#66fcf1]" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-rose-500 rounded-full text-[9px] font-extrabold flex items-center justify-center text-white animate-pulse">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#1f2833] border border-[#66fcf1]/20 rounded-xl shadow-2xl p-2 z-30 backdrop-blur-lg">
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#45f3ff]/10">
                    <span className="font-bold text-xs text-white">Alerts Center</span>
                    <span className="text-[10px] text-[#66fcf1] font-mono">{notifications.length} Unread</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto mt-1 divide-y divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">All alerts cleared!</div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className="p-2.5 hover:bg-[#0b0c10]/40 transition-colors flex flex-col gap-1 relative group">
                          <span className="font-semibold text-xs text-white pr-4">{n.title}</span>
                          <span className="text-[10px] text-slate-300 leading-normal">{n.message}</span>
                          <span className="text-[9px] text-[#66fcf1] mt-1 font-mono">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <button
                            onClick={(e) => markAsRead(n.id, e)}
                            className="absolute top-2.5 right-2 text-slate-500 hover:text-white"
                            title="Mark as read"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-6 w-[1px] bg-slate-800" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Welcome,</span>
              <span className="text-xs font-bold text-white">{user?.username}</span>
              <span className="text-[9px] bg-[#66fcf1]/10 text-[#66fcf1] px-1.5 py-0.5 rounded font-mono font-bold tracking-wide uppercase">{user?.role}</span>
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
