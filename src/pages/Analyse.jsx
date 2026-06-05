import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Clock, Loader2, BookOpen, Building2, FileSpreadsheet, Printer, PieChart } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

export default function Analyse() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    global: { total: 0, acceptes: 0, en_attente: 0, refuses: 0 },
    evolution: [],
    topOffres: [],
    domaines: []
  });

  const token = localStorage.getItem('token');

  const fetchData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/entreprises/candidatures/analyse', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success && result.data) {
        setData({
          global: result.data.global || { total: 0, acceptes: 0, en_attente: 0, refuses: 0 },
          evolution: Array.isArray(result.data.evolution) ? result.data.evolution : [],
          topOffres: Array.isArray(result.data.topOffres) ? result.data.topOffres : [],
          domaines: Array.isArray(result.data.domaines) ? result.data.domaines : []
        });
      } else {
        toast.error(result.message || 'Erreur chargement analyses');
      }
    } catch (error) {
      console.error('Erreur API:', error);
      toast.error('Impossible de contacter le serveur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
    else {
      setLoading(false);
      toast.error("Veuillez vous reconnecter");
    }
  }, [token]);

  const exportToCSV = () => {
    try {
      const headers = ['Titre Offre', 'Total Candidatures'];
      const rows = [headers.join(',')];
      data.topOffres.forEach(off => {
        rows.push(`"${off.titre}",${off.total}`);
      });
      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analyse_stagetrack_${new Date().toLocaleDateString()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Export CSV réussi');
    } catch (err) {
      toast.error("Erreur export");
    }
  };

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
        <p className="text-gray-500 font-bold">Chargement des analyses...</p>
      </div>
    );
  }

  const maxCandidatures = Math.max(...data.evolution.map(m => m.total || 0), 1);
  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600' },
  };
  const topStats = [
    { label: 'Candidatures totales', value: data.global.total, icon: Users, color: 'blue' },
    { label: "Taux d'acceptation", value: `${data.global.total ? Math.round((data.global.acceptes / data.global.total) * 100) : 0}%`, icon: TrendingUp, color: 'green' },
    { label: 'En attente', value: data.global.en_attente, icon: Clock, color: 'amber' },
    { label: 'Domaines actifs', value: data.domaines.length, icon: BookOpen, color: 'purple' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      <Toaster position="top-right" />
      <div className="print:hidden"><Sidebar /></div>

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10 print:m-0 print:p-0">
        <div className="max-w-7xl mx-auto">
          {/* En-tête */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h1 className="text-4xl font-black text-gray-900 flex items-center gap-4">
                <BarChart3 className="w-10 h-10 text-blue-600" />
                Tableau de Bord Analytique
              </h1>
              <p className="text-gray-500 mt-1">Analyse approfondie de vos offres et du flux de candidatures</p>
            </div>
            <div className="flex gap-3 print:hidden">
              <button onClick={exportToCSV} className="flex items-center gap-2 px-5 py-2.5 bg-white border rounded-2xl font-bold shadow-sm hover:bg-gray-50">
                <FileSpreadsheet className="w-5 h-5 text-green-600" /> Exporter CSV
              </button>
              <button onClick={handlePrint} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-2xl font-bold shadow-lg">
                <Printer className="w-5 h-5" /> Imprimer
              </button>
            </div>
          </div>

          {/* Cartes stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {topStats.map((stat, idx) => (
              <div key={idx} className="bg-white rounded-[2rem] p-8 shadow-xl hover:scale-105 transition-transform duration-300">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${colorMap[stat.color].bg} ${colorMap[stat.color].text}`}>
                  <stat.icon className="w-7 h-7" />
                </div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                <h3 className="text-4xl font-black text-gray-900">{stat.value}</h3>
              </div>
            ))}
          </div>

          {/* Graphique + statuts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Graphique évolution 12 mois */}
            <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-10 shadow-xl">
              <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                Évolution mensuelle (12 derniers mois)
              </h3>
              <div className="h-72 w-full">
                <div className="flex items-end justify-between h-full gap-2">
                  {data.evolution.map((item, idx) => {
                    const height = (item.total / maxCandidatures) * 100;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center group relative">
                        <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition bg-gray-800 text-white text-xs font-bold px-2 py-1 rounded">
                          {item.total}
                        </div>
                        <div
                          className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-500 group-hover:from-blue-600"
                          style={{ height: `${height}%`, minHeight: item.total > 0 ? '6px' : '2px' }}
                        />
                        <span className="text-[11px] font-bold text-gray-500 mt-2">{item.mois}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {data.evolution.every(m => m.total === 0) && (
                <p className="text-center text-gray-400 mt-6 italic">Aucune candidature reçue ces 12 derniers mois</p>
              )}
            </div>

            {/* Répartition statuts */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl">
              <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
                <PieChart className="w-6 h-6 text-blue-600" />
                Répartition statuts
              </h3>
              <div className="space-y-6">
                {[
                  { label: 'Acceptés', value: data.global.acceptes, color: 'bg-green-500' },
                  { label: 'En attente', value: data.global.en_attente, color: 'bg-amber-500' },
                  { label: 'Refusés', value: data.global.refuses, color: 'bg-red-500' }
                ].map((s, i) => {
                  const percent = data.global.total ? (s.value / data.global.total) * 100 : 0;
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-sm font-bold mb-1">
                        <span>{s.label}</span>
                        <span>{s.value}</span>
                      </div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${s.color} rounded-full`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 p-5 bg-blue-50 rounded-2xl">
                <p className="text-sm font-semibold text-blue-800">
                  💡 Taux de conversion : {data.global.total ? Math.round((data.global.acceptes / data.global.total) * 100) : 0}%
                </p>
              </div>
            </div>
          </div>

          {/* Offres populaires et domaines */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl">
              <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">🔥 Offres populaires</h3>
              {data.topOffres.length > 0 ? (
                data.topOffres.map((off, i) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl mb-3 last:mb-0">
                    <span className="font-bold">{off.titre}</span>
                    <span className="text-indigo-600 font-black">{off.total} candidatures</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 italic">Aucune offre pour le moment</p>
              )}
            </div>

            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl">
              <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">📂 Par domaine</h3>
              <div className="grid grid-cols-2 gap-4">
                {data.domaines.length > 0 ? (
                  data.domaines.map((dom, i) => (
                    <div key={i} className="bg-purple-50 p-4 rounded-2xl text-center">
                      <p className="font-bold text-purple-800">{dom.nom}</p>
                      <p className="text-2xl font-black text-purple-600">{dom.total_offres}</p>
                      <p className="text-xs text-purple-500">offres</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 italic col-span-2 text-center">Aucun domaine</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}