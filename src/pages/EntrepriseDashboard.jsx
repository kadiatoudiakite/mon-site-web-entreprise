import { useState, useEffect } from 'react';
import { Users, Briefcase, Clock, CheckCircle, AlertCircle, Edit2, Trash2, Eye, TrendingUp, Calendar, ArrowUpRight, Loader2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

export default function EntrepriseDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    actifs: 0,
    candidats: 0
  });
  const [recentPubs, setRecentPubs] = useState([]);

  const entreprise = JSON.parse(localStorage.getItem('entreprise') || '{}');
  const token = localStorage.getItem('token');

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/publications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        const pubs = data.data || [];
        setRecentPubs(pubs.slice(0, 5));
        setStats({
          total: pubs.length,
          actifs: pubs.filter(p => new Date(p.date_fin) > new Date()).length,
          candidats: 0 // Candidatures not yet implemented in backend
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-20 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Bonjour, <span className="text-indigo-600">{entreprise.nom || 'Entreprise'}</span> 👋
              </h1>
              <p className="text-gray-400 font-medium mt-1">Voici un aperçu de votre activité aujourd'hui.</p>
            </div>
            <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
               <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold">
                  {new Date().getDate()}
               </div>
               <div className="pr-4">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">Aujourd'hui</p>
                  <p className="text-sm font-bold text-gray-700">{new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
               </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <StatCard 
              label="Offres publiées" 
              value={stats.total} 
              icon={Briefcase} 
              color="indigo" 
              trend="+12%"
            />
            <StatCard 
              label="Stages actifs" 
              value={stats.actifs} 
              icon={CheckCircle} 
              color="green" 
              trend="En cours"
            />
            <StatCard 
              label="Candidatures" 
              value={stats.candidats} 
              icon={Users} 
              color="purple" 
              trend="Nouveau"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Publications Table */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 overflow-hidden border border-gray-100">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    <TrendingUp className="w-6 h-6 text-indigo-600" />
                    Publications récentes
                  </h3>
                  <a href="/dashboard/publication" className="text-sm font-bold text-indigo-600 hover:underline underline-offset-4">Voir tout</a>
                </div>

                {loading ? (
                  <div className="p-20 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-indigo-600" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
                          <th className="px-8 py-4">Titre de l'offre</th>
                          <th className="px-8 py-4">Domaine</th>
                          <th className="px-8 py-4">Candidats</th>
                          <th className="px-8 py-4">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {recentPubs.length > 0 ? recentPubs.map((pub) => (
                          <tr key={pub.id} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="px-8 py-6">
                              <p className="font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">{pub.titre}</p>
                              <div className="flex items-center gap-2 mt-1 text-xs text-gray-400 font-medium">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(pub.date_debut).toLocaleDateString()}</span>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <span className="px-4 py-1.5 bg-gray-50 text-gray-600 text-[11px] font-bold rounded-lg border border-gray-100">
                                {pub.domaine_nom || 'Informatique'}
                              </span>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs">0</div>
                                <span className="text-xs text-gray-400 font-medium">Postulants</span>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-1.5 text-green-500 font-bold text-xs">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                Actif
                              </div>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan="4" className="px-8 py-20 text-center">
                               <p className="text-gray-400 font-medium italic">Aucune publication récente</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar - Suggestions / Activity */}
            <div className="space-y-8">
               <div className="premium-gradient rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                  <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-4">Trouvez vos futurs talents !</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed mb-6">
                      Saviez-vous que les entreprises avec un profil complet reçoivent 40% plus de candidatures ?
                    </p>
                    <button 
                      onClick={() => window.location.href='/dashboard/profil'}
                      className="w-full py-4 bg-white text-indigo-600 font-bold rounded-2xl shadow-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                    >
                      <span>Compléter mon profil</span>
                      <ArrowUpRight className="w-5 h-5" />
                    </button>
                  </div>
               </div>

               <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Action rapide</h3>
                  <div className="space-y-4">
                    <QuickActionButton 
                      label="Publier un nouveau stage" 
                      onClick={() => window.location.href='/dashboard/publication/nouvelle'}
                      icon={PlusIcon} 
                    />
                    <QuickActionButton 
                      label="Voir les candidatures" 
                      onClick={() => window.location.href='/dashboard/candidatures'}
                      icon={Users} 
                    />
                  </div>
               </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

const StatCard = ({ label, value, icon: Icon, color, trend }) => {
  const colors = {
    indigo: "text-indigo-600 bg-indigo-50 border-indigo-100 shadow-indigo-100",
    green: "text-green-600 bg-green-50 border-green-100 shadow-green-100",
    purple: "text-purple-600 bg-purple-50 border-purple-100 shadow-purple-100"
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100 relative group hover:scale-[1.02] transition-all duration-300">
      <div className="flex justify-between items-start mb-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6 ${colors[color]}`}>
          <Icon className="w-7 h-7" />
        </div>
        <div className="flex flex-col items-end">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md ${colors[color]}`}>{trend}</span>
        </div>
      </div>
      <div>
        <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">{label}</p>
        <h2 className="text-4xl font-extrabold text-gray-900 mt-2">{value}</h2>
      </div>
    </div>
  );
};

const QuickActionButton = ({ label, onClick, icon: Icon }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center gap-4 p-4 bg-gray-50 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all group"
  >
    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-gray-400 group-hover:text-indigo-600 shadow-sm">
      <Icon className="w-5 h-5" />
    </div>
    <span className="font-bold text-sm text-left">{label}</span>
  </button>
);

const PlusIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);
