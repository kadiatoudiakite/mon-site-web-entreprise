import { Bell, CheckCircle, X, Clock, User, FileText, MessageSquare, Loader2, RefreshCw, Filter, Sparkles } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

// Helper pour le temps relatif
const getRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return "À l'instant";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const token = localStorage.getItem('token');

  // Decode simple JWT payload (no validation) to get user id/role
  const parseJwt = (t) => {
    try {
      const payload = t.split('.')[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decodeURIComponent(escape(decoded)));
    } catch (e) { return null; }
  };
  const jwtPayload = token ? parseJwt(token) : null;
  const currentUserId = jwtPayload?.id || jwtPayload?.userId || jwtPayload?.sub || null;
  const currentUserRole = jwtPayload?.role || jwtPayload?.user?.role || null;

  const markAllAsRead = useCallback(async (isSilent = false) => {
    try {
      const res = await fetch('http://localhost:5000/api/notifications/marquer-tout-lu', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if ((await res.json()).success) {
        setNotifications(prev => prev.map(n => ({ ...n, statut: 'lu' })));
        if (!isSilent) toast.success('Tout est lu');
      }
    } catch (error) { if (!isSilent) toast.error('Erreur'); }
  }, [token]);

  const fetchNotifications = useCallback(async (isSilent = false) => {
    if (!token) return;
    try {
      if (!isSilent) setRefreshing(true);
      const res = await fetch('http://localhost:5000/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        if (isSilent && data.data.length > notifications.length) {
          toast.success('Nouvelle alerte reçue', { icon: '🔔' });
        }
        // Filtrage côté client :
        // - Pour une entreprise, ne pas afficher les notifications de type 'offre'
        // - Éviter d'afficher les notifications créées par le même utilisateur (si info dispo)
        const filtered = data.data.filter(n => {
          // remove offres for companies
          if (currentUserRole === 'entreprise' && n.type === 'offre') return false;

          // if the notification contains creator info, hide if same actor
          if (n.created_by_type && n.created_by_id && String(n.created_by_id) === String(currentUserId)) return false;
          if (n.created_by && n.created_by === 'etudiant' && n.id_etudiant && String(n.id_etudiant) === String(currentUserId)) return false;
          if (n.created_by && n.created_by === 'entreprise' && n.id_entreprise && String(n.id_entreprise) === String(currentUserId)) return false;

          return true;
        });

        setNotifications(filtered);
        
        // MARQUAGE AUTOMATIQUE DÈS L'OUVERTURE
        if (!isSilent && filtered.some(n => n.statut === 'non_lu')) {
          markAllAsRead(true);
        }
      }
    } catch (error) {
      console.error('Erreur notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, notifications.length, markAllAsRead]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => fetchNotifications(true), 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const deleteNotification = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if ((await res.json()).success) {
        setNotifications(notifications.filter(n => n.id !== id));
        toast.success('Supprimée');
      }
    } catch (error) { toast.error('Erreur'); }
  };

  const getTypeStyles = (type) => {
    switch (type) {
      case 'candidature': return { color: 'text-blue-600', bg: 'bg-blue-50', icon: User };
      case 'partenariat': return { color: 'text-purple-600', bg: 'bg-purple-50', icon: FileText };
      case 'offre': return { color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Clock };
      case 'message': return { color: 'text-amber-600', bg: 'bg-amber-50', icon: MessageSquare };
      case 'alerte': return { color: 'text-rose-600', bg: 'bg-rose-50', icon: Bell };
      default: return { color: 'text-gray-600', bg: 'bg-gray-50', icon: Bell };
    }
  };

  const unreadCount = notifications.filter(n => n.statut === 'non_lu').length;
  const filteredNotifications = filter === 'all' ? notifications : filter === 'non_lu' ? notifications.filter(n => n.statut === 'non_lu') : notifications.filter(n => n.type === filter);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 bg-white">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
          <Loader2 className="w-12 h-12 text-indigo-600" />
        </motion.div>
        <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Synchronisation du flux...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF]">
      <Toaster position="top-center" />
      <Sidebar />

      <main className="md:ml-64 pt-24 pb-20 px-4 md:px-8 max-w-5xl mx-auto">
        {/* Header Premium */}
        <header className="mb-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Centre de contrôle</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">Activités</h1>
            </div>
            
            <button 
              onClick={() => fetchNotifications()} 
              disabled={refreshing}
              className={`p-4 bg-white border-2 border-gray-100 rounded-[2rem] text-gray-400 hover:text-indigo-600 hover:border-indigo-100 transition-all duration-500 shadow-sm ${refreshing ? 'animate-pulse' : 'hover:rotate-180'}`}
            >
              <RefreshCw className={`w-6 h-6 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        {/* Filtres Design */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-4 no-scrollbar">
          {[
            { key: 'all', label: 'Toutes' },
            { key: 'non_lu', label: 'Rentes' },
            { key: 'candidature', label: 'Candidats' },
            { key: 'partenariat', label: 'Université' },
            { key: 'message', label: 'Messages' },
          ].map(f => (
            <button 
              key={f.key} 
              onClick={() => setFilter(f.key)} 
              className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-300 ${filter === f.key ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white text-gray-400 border-2 border-gray-50 hover:border-gray-100'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Flux de notifications */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((notification) => {
                const styles = getTypeStyles(notification.type);
                const Icon = styles.icon;
                const isUnread = notification.statut === 'non_lu';
                
                return (
                  <motion.div
                    key={notification.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`group relative bg-white p-6 rounded-[2.5rem] border-2 transition-all duration-500 ${isUnread ? 'border-indigo-50 shadow-lg shadow-indigo-50/50' : 'border-gray-50/50 hover:border-indigo-50 hover:shadow-xl hover:shadow-gray-100/50'}`}
                  >
                    <div className="flex items-start gap-6">
                      {/* Icône Design */}
                      <div className={`shrink-0 w-14 h-14 rounded-[1.5rem] flex items-center justify-center border-2 border-white shadow-inner ${styles.bg} ${styles.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>

                      {/* Contenu */}
                      <div className="flex-1 min-w-0 pt-1">
                        <div className="flex items-center justify-between gap-4 mb-1">
                          <h4 className="text-lg font-black text-gray-900 tracking-tight truncate">
                            {notification.titre}
                          </h4>
                          <span className="shrink-0 text-[10px] font-black text-gray-300 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">
                            {getRelativeTime(notification.created_at)}
                          </span>
                        </div>
                        
                        <p className="text-gray-500 font-medium leading-relaxed mb-4">
                          {notification.message}
                        </p>

                        {/* Badges contextuels */}
                        <div className="flex flex-wrap items-center gap-2">
                           {notification.universite_nom && (
                             <div className="px-3 py-1.5 bg-gray-50 rounded-xl flex items-center gap-2">
                               <div className="w-4 h-4 bg-white rounded-md flex items-center justify-center text-[10px] shadow-sm">🎓</div>
                               <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">{notification.universite_nom}</span>
                             </div>
                           )}
                           {notification.etudiant_nom && (
                             <div className="px-3 py-1.5 bg-gray-50 rounded-xl flex items-center gap-2">
                               <div className="w-4 h-4 bg-white rounded-md flex items-center justify-center text-[10px] shadow-sm">👤</div>
                               <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">{notification.etudiant_nom}</span>
                             </div>
                           )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 self-center">
                        <button 
                          onClick={() => deleteNotification(notification.id)} 
                          className="p-3 text-gray-200 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all duration-300 opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    {isUnread && <div className="absolute top-4 left-4 w-3 h-3 bg-indigo-600 rounded-full border-4 border-white shadow-sm animate-pulse" />}
                  </motion.div>
                );
              })
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="py-32 flex flex-col items-center justify-center text-center px-6"
              >
                <div className="w-24 h-24 bg-gray-50 rounded-[2.5rem] flex items-center justify-center mb-6">
                  <Bell className="w-10 h-10 text-gray-200" />
                </div>
                <h3 className="text-xl font-black text-gray-400 uppercase tracking-tighter">Votre flux est vide</h3>
                <p className="text-gray-400 text-sm mt-1">Revenez plus tard pour de nouvelles activités.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
}
