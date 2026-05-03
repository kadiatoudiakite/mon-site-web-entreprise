import { Plus, Calendar, Download, Edit2, Trash2, Loader2, FileText, Briefcase, Clock, Tag, AlertCircle, ChevronRight, Search, CheckCircle2, Users } from 'lucide-react';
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
      setLoading(false);
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/publications`, {
        headers: {
          'Authorization': `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setPublications(data.data || []);
      } else {
        toast.error(data.message || 'Erreur lors du chargement');
      }
    } catch (error) {
      console.error(error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublications();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous supprimer cette offre ?')) return;
    try {
      const response = await fetch(`${API_BASE}/api/publications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();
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
    <div className="min-h-screen bg-[#f8fafc]">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Mes Publications</h1>
              <p className="text-slate-500 font-bold mt-1">Gérez vos opportunités de stage</p>
            </div>
            <button
              onClick={() => navigate('/dashboard/publication/nouvelle')}
              className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-3"
            >
              <Plus className="w-5 h-5" /> Publier une offre
            </button>
          </div>

          <div className="relative mb-12">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher par titre ou domaine..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-6 py-5 bg-white border border-slate-200 rounded-3xl shadow-sm focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-lg"
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
              <p className="text-slate-500 font-black">Récupération des offres...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredPublications.length === 0 ? (
                <div className="col-span-full bg-white rounded-[3rem] p-24 text-center border-2 border-dashed border-slate-200">
                  <AlertCircle className="w-16 h-16 text-slate-200 mx-auto mb-6" />
                  <h3 className="text-2xl font-black text-slate-900 mb-2">Aucune offre trouvée</h3>
                  <p className="text-slate-400 font-bold">Commencez par créer votre première publication de stage.</p>
                </div>
              ) : (
                filteredPublications.map((pub) => (
                  <div key={pub.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col group">
                    <div className="h-48 bg-slate-900 relative">
                       {pub.fichier && /\.(jpg|jpeg|png)$/i.test(pub.fichier) ? (
                         <img src={`${API_BASE}/uploads/${pub.fichier}`} alt="" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform" />
                       ) : (
                         <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-12 h-12 text-white/20" /></div>
                       )}
                       <div className="absolute top-6 right-6">
                         <span className="px-4 py-1.5 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">{pub.statut}</span>
                       </div>
                    </div>
                    <div className="p-8 flex flex-col flex-1">
                      <h3 className="text-xl font-black text-slate-900 mb-4 line-clamp-2">{pub.titre}</h3>
                      <p className="text-slate-500 text-sm font-medium line-clamp-3 mb-8">{pub.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mb-8 pt-6 border-t border-slate-50">
                        <div className="bg-slate-50 p-3 rounded-xl text-center">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Durée</p>
                          <p className="text-xs font-black text-slate-700">{pub.duree}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl text-center">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Début</p>
                          <p className="text-xs font-black text-slate-700">{new Date(pub.date_debut).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex gap-2">
                          <button onClick={() => navigate(`/dashboard/candidatures?offreId=${pub.id}`)} className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm" title="Voir candidats">
                            <Users className="w-4 h-4" />
                          </button>
                          <button onClick={() => navigate(`/dashboard/publication/edit/${pub.id}`)} className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center hover:bg-slate-700 hover:text-white transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(pub.id)} className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {pub.fichier && (
                           <button onClick={() => window.open(`${API_BASE}/uploads/${pub.fichier}`)} className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all shadow-lg">
                             <Download className="w-4 h-4" />
                           </button>
                        )}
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
