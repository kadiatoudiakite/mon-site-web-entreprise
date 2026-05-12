import { Bell, CheckCircle, X, Clock, User, FileText, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (error) {
      console.error('Erreur notifications:', error);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/marquer-lu/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(notifications.map(n => n.id === id ? { ...n, statut: 'lu' } : n));
        toast.success('Marquée comme lue');
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const deleteNotification = async (id) => {
    if (!window.confirm('Supprimer cette notification ?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(notifications.filter(n => n.id !== id));
        toast.success('Notification supprimée');
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'candidature': return 'bg-blue-100 text-blue-800';
      case 'partenariat': return 'bg-purple-100 text-purple-800';
      case 'offre': return 'bg-green-100 text-green-800';
      case 'alerte': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'candidature': return User;
      case 'partenariat': return FileText;
      case 'offre': return Clock;
      default: return Bell;
    }
  };

  const unreadCount = notifications.filter(n => n.statut === 'non_lu').length;
  const todayCount = notifications.filter(n => {
    const d = new Date(n.created_at).toLocaleDateString();
    return d === new Date().toLocaleDateString();
  }).length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
        <p className="text-gray-500 font-bold">Chargement des notifications...</p>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-2">
                  Notifications
                </h1>
                <p className="text-gray-600">
                  {unreadCount > 0
                    ? `Vous avez ${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
                    : 'Toutes vos notifications ont été lues'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total</p>
                  <h3 className="text-3xl font-bold text-gray-800">{notifications.length}</h3>
                </div>
                <Bell className="w-10 h-10 text-blue-600 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Non lues</p>
                  <h3 className="text-3xl font-bold text-red-600">{unreadCount}</h3>
                </div>
                <Bell className="w-10 h-10 text-red-600 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Aujourd'hui</p>
                  <h3 className="text-3xl font-bold text-green-600">{todayCount}</h3>
                </div>
                <CheckCircle className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </div>
          </div>

          {/* Liste des notifications */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Bell className="w-6 h-6 text-indigo-600" />
                Toutes les notifications
              </h3>
            </div>

            <div className="divide-y divide-gray-200">
              {notifications.length > 0 ? (
                notifications.map((notification) => {
                  const Icon = getIcon(notification.type);
                  const isUnread = notification.statut === 'non_lu';
                  return (
                    <div
                      key={notification.id}
                      className={`p-6 hover:bg-gray-50 transition-colors ${
                        isUnread ? 'bg-blue-50/50 border-l-4 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-full ${getTypeColor(notification.type)}`}>
                          <Icon className="w-5 h-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h4 className={`text-lg font-semibold ${isUnread ? 'text-gray-900' : 'text-gray-700'}`}>
                                {notification.titre}
                              </h4>
                              <p className={`mt-1 ${isUnread ? 'text-gray-700' : 'text-gray-600'}`}>
                                {notification.message}
                              </p>
                              <p className="text-sm text-gray-500 mt-2">
                                {new Date(notification.created_at).toLocaleString('fr-FR')}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              {isUnread && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                  title="Marquer comme lu"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                title="Supprimer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center">
                  <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Aucune notification pour le moment</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
