import { Plus, Calendar, Download, Edit2, Trash2, Loader2, Briefcase, Users, Eye, Heart, MessageCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

export default function Publication() {
  const navigate = useNavigate();
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const getToken = () => localStorage.getItem('token');
  const isAuthenticated = () => !!getToken();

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
        toast.success('Offre supprimée');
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

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Mes Publications</h1>
              <p className="text-slate-600 mt-1">Gérez vos offres de stage</p>
            </div>
            <button
              onClick={() => navigate('/dashboard/publication/nouvelle')}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold flex items-center gap-3 transition-all shadow-lg shadow-blue-100"
            >
              <Plus className="w-5 h-5" /> Nouvelle Offre
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-10">
            <input
              type="text"
              placeholder="Rechercher par titre ou domaine..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-3xl focus:outline-none focus:border-blue-500 text-lg"
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
              <p className="mt-4 text-slate-600 font-medium">Chargement des offres...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPublications.length === 0 ? (
                <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                  <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-slate-700">Aucune offre trouvée</h3>
                </div>
              ) : (
                filteredPublications.map((pub) => (
                  <div
                    key={pub.id}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group"
                  >
                    {/* Image / Header */}
                    <div className="h-44 bg-slate-900 relative">
                      {pub.fichier && /\.(jpg|jpeg|png)$/i.test(pub.fichier) ? (
                        <img
                          src={`${API_BASE}/uploads/${pub.fichier}`}
                          alt={pub.titre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-800">
                          <Briefcase className="w-12 h-12 text-white/30" />
                        </div>
                      )}

                      <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
                          {pub.statut}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="font-semibold text-lg line-clamp-2 text-slate-900 mb-2">
                        {pub.titre}
                      </h3>
                      <p className="text-sm text-slate-500 line-clamp-3 mb-6">
                        {pub.description}
                      </p>

                      <div className="flex justify-between text-xs text-slate-500 mb-6">
                        <div>
                          <span className="font-medium">Durée :</span> {pub.duree}
                        </div>
                        <div>
                          <span className="font-medium">Début :</span> {new Date(pub.date_debut).toLocaleDateString('fr-FR')}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-4 border-t">
            
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/dashboard/publication/${pub.id}`)}
                            className="p-3 hover:bg-slate-100 rounded-2xl transition-colors"
                            title="Voir détails"
                          >
                            <Eye className="w-5 h-5 text-slate-600" />
                          </button>
                          <button
                            onClick={() => navigate(`/dashboard/candidatures?offreId=${pub.id}`)}
                            className="p-3 hover:bg-blue-50 text-blue-600 rounded-2xl transition-colors"
                            title="Candidatures"
                          >
                            <Users className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/dashboard/publication/edit/${pub.id}`)}
                            className="p-3 hover:bg-amber-50 text-amber-600 rounded-2xl transition-colors"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(pub.id)}
                            className="p-3 hover:bg-red-50 text-red-600 rounded-2xl transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}