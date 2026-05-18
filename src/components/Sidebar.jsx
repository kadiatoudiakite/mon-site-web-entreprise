import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Menu, X, Home, FileText, BarChart3, User, Wrench, Mail, Bell, Settings, LogOut, Users, UserCheck, ChevronRight, MessageSquare
} from 'lucide-react';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  const fetchUnreadCounts = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const [msgRes, notifRes] = await Promise.all([
        fetch('http://localhost:5000/api/messagerie/unread-count', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('http://localhost:5000/api/notifications/unread-count', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const msgData = await msgRes.json();
      const notifData = await notifRes.json();
      setUnreadCount(msgData.count || 0);
      setNotificationCount(notifData.count || 0);
    } catch (e) {
      console.error('Erreur fetch unread counts:', e);
    }
  };

  useEffect(() => {
    fetchUnreadCounts();
    const interval = setInterval(fetchUnreadCounts, 10000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { label: 'Accueil', icon: Home, href: '/dashboard' },
    { label: 'Publication', icon: FileText, href: '/dashboard/publication' },
    { label: 'Candidatures', icon: Users, href: '/dashboard/candidatures' },
    { label: 'Stagiaires', icon: UserCheck, href: '/dashboard/stagiaires' },
    { label: 'Analyse', icon: BarChart3, href: '/dashboard/analyse' },
    { label: 'Rapports', icon: FileText, href: '/dashboard/rapports' },
    { label: 'Notifications', icon: Bell, href: '/dashboard/notifications', count: notificationCount, hasNotification: true },
    { label: 'Messagerie', icon: MessageSquare, href: '/dashboard/messagerie', count: unreadCount },
    { label: 'Profil', icon: User, href: '/dashboard/profil' },
    { label: 'Service', icon: Wrench, href: '/dashboard/service' },
    { label: 'Contact', icon: Mail, href: '/dashboard/contact' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('entreprise');
    navigate('/login');
  };

  const NavItem = ({ item, mobile = false }) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.href;
    
    return (
      <Link
        to={item.href}
        onClick={() => {
          if (mobile) setIsOpen(false);
        }}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative ${
          isActive 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
            : 'text-gray-400 hover:bg-white/5 hover:text-white'
        }`}
      >
        <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
        <span className="font-bold tracking-tight text-sm">{item.label}</span>
        
        {item.count > 0 && (
          <span className="ml-auto bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-bounce shadow-lg shadow-red-500/30">
            {item.count}
          </span>
        )}

        {item.hasNotification && !item.count && !isActive && (
          <span className="ml-auto w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50"></span>
        )}
        {isActive && <ChevronRight className="ml-auto w-4 h-4 opacity-50" />}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Toggle Button - Always visible on small screens */}
      <div className="md:hidden fixed top-4 left-4 z-[100]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-3 bg-gray-900 text-white rounded-xl shadow-2xl border border-white/10 hover:scale-105 active:scale-95 transition-all"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-[90] w-64 bg-gray-900 shadow-2xl transition-transform duration-500 ease-in-out border-r border-white/5
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full p-4">
          {/* Logo Section */}
          <div className="flex items-center gap-3 px-4 py-8 mb-4 border-b border-white/5">
            <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center shadow-xl">
              <BarChart3 className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-white text-xl font-black tracking-tighter">StageTrack</h1>
              <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest leading-none">Enterprise Portal</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-1">
            {menuItems.map((item) => (
              <NavItem key={item.href} item={item} mobile={isOpen} />
            ))}
          </nav>

          {/* Footer / Logout */}
          <div className="mt-auto pt-6 border-t border-white/5">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-3 px-4 py-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl font-bold transition-all duration-300 group shadow-lg hover:shadow-red-500/20"
            >
              <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm">Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}