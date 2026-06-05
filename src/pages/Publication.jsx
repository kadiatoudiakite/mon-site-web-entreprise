import { Plus, Calendar, Users, Edit2, Trash2, Loader2, Briefcase, Clock, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import Modal from '../components/Modal';
import { toast, Toaster } from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

export default function Publication() {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selectedPubId, setSelectedPubId] = useState(null);

  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const getToken = () => localStorage.getItem('token');
  const isAuthenticated = () => !!getToken();

  // Statut de la publication
  const getPublicationStatus = (pub) => {
    const now = new Date();
    const debut = new Date(pub.date_debut);
    const fin = new Date(pub.date_fin);

    if (now < debut) return { label: 'À venir', color: 'bg-amber-500', icon: Clock };
    if (now >= debut && now <= fin) return { label: 'En cours', color: 'bg-emerald-500', icon: Users };
    return { label: 'Terminé', color: 'bg-gray-500', icon: Clock };
  };

  const fetchPublications = async () => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/publications`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();
      if (data.success) setPublications(data.data || []);
    } catch (error) {
      toast.error('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublications();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette offre ?')) return;

    try {
      const res = await fetch(`${API_BASE}/api/publications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await res.json();

      if (data.success) {
        setPublications(prev => prev.filter(p => p.id !== id));
        toast.success('Offre supprimée avec succès');
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const filteredPublications = publications.filter(pub =>
    pub.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pub.domaine_nom?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-24 pb-16 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Mes Publications</h1>
              <p className="text-slate-600 mt-2 text-lg">Gérez vos offres de stage et alternance</p>
            </div>

            <button
              onClick={() => navigate('/dashboard/publication/nouvelle')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-3xl font-semibold flex items-center gap-3 transition-all shadow-xl shadow-blue-500/20 hover:shadow-2xl hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Nouvelle Offre
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-10">
            <input
              type="text"
              placeholder="Rechercher par titre, domaine ou entreprise..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-3xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-lg placeholder:text-slate-400"
            />
            <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <Loader2 className="w-14 h-14 animate-spin text-blue-600" />
              <p className="mt-6 text-slate-600 font-medium text-lg">Chargement de vos offres...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredPublications.length === 0 ? (
                <div className="col-span-full text-center py-24 bg-white rounded-3xl border border-dashed border-slate-300">
                  <Briefcase className="w-20 h-20 text-slate-300 mx-auto mb-6" />
                  <h3 className="text-2xl font-semibold text-slate-700">Aucune offre trouvée</h3>
                  <p className="text-slate-500 mt-2">Créez une nouvelle offre pour commencer</p>
                </div>
              ) : (
                filteredPublications.map((pub) => {
                  const status = getPublicationStatus(pub);
                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={pub.id}
                      className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group"
                    >
                      {/* Image Header */}
                      <div className="h-52 relative">
                        {pub.fichier && /\.(jpg|jpeg|png|webp)$/i.test(pub.fichier) ? (
                          <img
                            src={`${API_BASE}/uploads/${pub.fichier}`}
                            alt={pub.titre}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                            <Briefcase className="w-16 h-16 text-white/20" />
                          </div>
                        )}

                        {/* Status Badge */}
                        <div className="absolute top-5 right-5">
                          <span className={`flex items-center gap-1.5 px-4 py-1.5 ${status.color} text-white text-xs font-bold rounded-2xl shadow-md`}>
                            <StatusIcon className="w-4 h-4" />
                            {status.label}
                          </span>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-6">
                        <h3 className="font-semibold text-xl text-slate-900 line-clamp-2 leading-tight mb-3 group-hover:text-blue-600 transition-colors">
                          {pub.titre}
                        </h3>

                        <p className="text-slate-600 text-sm line-clamp-3 mb-6 leading-relaxed">
                          {pub.description}
                        </p>

                        {/* Infos */}
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center gap-3 text-slate-500">
                            <Clock className="w-4 h-4" />
                            <span><strong>Durée :</strong> {pub.duree}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-500">
                            <Calendar className="w-4 h-4" />
                            <span><strong>Début :</strong> {new Date(pub.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                          {pub.domaine_nom && (
                            <div className="flex items-center gap-3 text-slate-500">
                              <MapPin className="w-4 h-4" />
                              <span>{pub.domaine_nom}</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
                          <button
                            onClick={() => navigate(`/dashboard/candidatures?offreId=${pub.id}`)}
                            className="flex items-center gap-2 px-5 py-3 text-blue-600 hover:bg-blue-50 rounded-2xl transition-colors font-medium"
                          >
                            <Users className="w-5 h-5" />
                            Candidatures
                          </button>

                          <div className="flex gap-2">
                            <button
                              onClick={() => navigate(`/dashboard/publication/edit/${pub.id}`)}
                              className="p-3 text-amber-600 hover:bg-amber-50 rounded-2xl transition-all hover:scale-110"
                              title="Modifier"
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(pub.id)}
                              className="p-3 text-red-600 hover:bg-red-50 rounded-2xl transition-all hover:scale-110"
                              title="Supprimer"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Modal */}
      {showModal && selectedPubId && (
        <Modal isOpen={showModal} onClose={() => { setShowModal(false); setSelectedPubId(null); }}>
          <PublicationDetailModal id={selectedPubId} onClose={() => { setShowModal(false); setSelectedPubId(null); }} />
        </Modal>
      )}
    </div>
  );
}