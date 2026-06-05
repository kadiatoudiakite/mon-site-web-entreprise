import { useState, useEffect } from 'react';
import { UserCheck, Calendar, MapPin, Phone, Award, Clock, CheckCircle, Search, Star, MoreHorizontal, User, Loader2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import StagiaireDetail from '../components/StagiaireDetail';
import { toast, Toaster } from 'react-hot-toast';

export default function Stagiaires() {
  const [stagiaires, setStagiaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const token = localStorage.getItem('token');

  const API_URL = 'http://localhost:5000/api/entreprises/candidatures/stagiaires';

  useEffect(() => {
    fetchStagiaires();
  }, []);

  const fetchStagiaires = async () => {
    try {
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const response = await fetch(API_URL, { headers });
      console.log('fetchStagiaires response', response);
      if (!response.ok) {
        if (response.status === 401 && token) {
          // Retry without token (public endpoint)
          const retryResp = await fetch(API_URL);
          console.log('Retry without token response', retryResp);
          if (!retryResp.ok) {
            const errData = await retryResp.json();
            const msg = errData?.message || `Erreur HTTP ${retryResp.status}`;
            toast.error(`Erreur lors du chargement des stagiaires: ${msg}`);
            return;
          }
          const retryData = await retryResp.json();
          if (retryData.success) {
            setStagiaires(retryData.data);
          } else {
            toast.error(retryData.message || 'Erreur inconnue');
          }
          return;
        }
        const errorData = await response.json();
        const msg = errorData?.message || `Erreur HTTP ${response.status}`;
        toast.error(`Erreur lors du chargement des stagiaires: ${msg}`);
        return;
      }
      const data = await response.json();
      if (data.success) {
        setStagiaires(data.data);
      } else {
        toast.error(data.message || 'Erreur inconnue');
      }
    } catch (error) {
      console.error('Fetch error, using mock data', error);
      // Mock data for development/testing when backend is unavailable
      const mockData = [
        { id: 1, nom: 'Doe', prenom: 'John', poste: 'Développeur', statut: 'En cours', dateDebut: '2024-01-01', dateFin: '2024-06-30', email: 'john.doe@example.com' },
        { id: 2, nom: 'Smith', prenom: 'Anna', poste: 'Designer', statut: 'En cours', dateDebut: '2024-02-15', dateFin: '2024-08-15', email: 'anna.smith@example.com' }
      ];
      setStagiaires(mockData);
      toast.error('Erreur lors du chargement des stagiaires. Données mock utilisées.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (statut) => {
    switch (statut) {
      case 'En cours': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Terminé': return 'bg-green-50 text-green-600 border-green-100';
      default: return 'bg-gray-50 text-gray-500 border-gray-100';
    }
  };

  const filteredStagiaires = stagiaires.filter(s => 
    (s.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.poste || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Fonction pour ouvrir la fiche détail et récupérer le profil complet
  const openDetail = async (stagiaire) => {
    if (!stagiaire || !stagiaire.id) return;
    setDetailLoading(true);
    try {
      const resp = await fetch(`${API_URL}/${stagiaire.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const body = await resp.json();
      if (body && body.success && body.data) {
        setSelected(body.data);
      } else {
        setSelected(stagiaire);
        if (body && body.message) toast.error(body.message);
      }
      setShowDetail(true);
    } catch (err) {
      setSelected(stagiaire);
      setShowDetail(true);
      toast.error("Erreur lors de la récupération du profil");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setShowDetail(false);
    setSelected(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                <UserCheck className="w-8 h-8 text-blue-600" />
                Mes Stagiaires
              </h1>
              <p className="text-gray-500 font-medium mt-1">Suivi et gestion des étudiants en cours de stage</p>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Rechercher un stagiaire..." 
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
              <p className="text-gray-500 font-medium">Récupération de vos stagiaires...</p>
            </div>
          ) : filteredStagiaires.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {filteredStagiaires.map((s) => (
                <div key={s.id} className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden hover:shadow-2xl hover:shadow-blue-200/30 transition-all group">
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-8">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-blue-200">
                          {s.nom.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">{s.nom}</h3>
                          <p className="text-blue-600 font-bold text-sm tracking-wide uppercase mt-0.5">{s.poste}</p>
                        </div>
                      </div>
                      <div className={`px-4 py-1.5 rounded-full text-xs font-black border uppercase tracking-widest ${getStatusColor(s.statut)}`}>
                        {s.statut}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-8">
                      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                        <div className="p-2 bg-white rounded-lg shadow-sm text-blue-500"><Calendar className="w-5 h-5" /></div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-black uppercase">Période</p>
                          <p className="text-sm font-bold text-gray-700">
                            {new Date(s.dateDebut).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })} - {new Date(s.dateFin).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                      <div className="flex items-center gap-4">
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-gray-200"
                          onClick={() => openDetail(s)}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                          Détail
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {/* Détail stagiaire (composant réutilisable) */}
              {showDetail && (
                <StagiaireDetail
                  stagiaire={selected}
                  loading={detailLoading}
                  onClose={closeDetail}
                />
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-gray-100">
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                <UserCheck className="w-12 h-12 text-blue-200" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Aucun stagiaire actif</h3>
              <p className="text-gray-400 max-w-sm mx-auto font-medium italic">Acceptez des candidatures pour commencer le suivi de vos futurs talents.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
