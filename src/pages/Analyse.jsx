import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Clock, Loader2, Calendar, BookOpen, Building2, Briefcase, Download, FileSpreadsheet, Printer, PieChart, CheckCircle, XCircle } from 'lucide-react';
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
        setData(result.data);
      } else {
        console.error('Erreur API:', result.message);
      }
    } catch (error) {
      console.error('Erreur Fetch:', error);
      toast.error('Erreur lors de la récupération des données d\'analyse');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    } else {
      setLoading(false);
      toast.error("Veuillez vous reconnecter");
    }
  }, [token]);

  const exportToCSV = () => {
    try {
      const headers = ['Titre Offre', 'Total Candidatures'];
      const csvRows = [headers.join(',')];
      
      (data.topOffres || []).forEach(item => {
        csvRows.push(`"${item.titre}",${item.total}`);
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `analyse_stagetrack_${new Date().toLocaleDateString()}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Rapport exporté en CSV');
    } catch (err) {
      toast.error("Erreur lors de l'exportation");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
        <p className="text-gray-500 font-bold tracking-tight">Génération des analyses en cours...</p>
      </div>
    );
  }

  // Couleurs statiques pour éviter les problèmes de Tailwind dynamique
  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', shadow: 'shadow-blue-200' },
    green: { bg: 'bg-green-50', text: 'text-green-600', shadow: 'shadow-green-200' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', shadow: 'shadow-amber-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', shadow: 'shadow-purple-200' },
  };

  const topStats = [
    { label: 'Candidatures Totales', value: data.global?.total || 0, icon: Users, color: 'blue' },
    { label: 'Taux d\'Acceptation', value: `${data.global?.total > 0 ? Math.round((data.global.acceptes / data.global.total) * 100) : 0}%`, icon: TrendingUp, color: 'green' },
    { label: 'En Attente', value: data.global?.en_attente || 0, icon: Clock, color: 'amber' },
    { label: 'Domaines Actifs', value: data.domaines?.length || 0, icon: BookOpen, color: 'purple' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      <Toaster position="top-right" />
      <div className="print:hidden">
        <Sidebar />
      </div>

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10 print:m-0 print:p-0">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-4">
                <BarChart3 className="w-10 h-10 text-blue-600" />
                Tableau de Bord Analytique
              </h1>
              <p className="text-gray-500 font-medium mt-1">Analyse approfondie de vos offres et du flux de candidatures.</p>
            </div>
            
            <div className="flex items-center gap-3 print:hidden">
              <button 
                onClick={exportToCSV}
                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
              >
                <FileSpreadsheet className="w-5 h-5 text-green-600" />
                Exporter CSV
              </button>
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
              >
                <Printer className="w-5 h-5" />
                Imprimer Rapport
              </button>
            </div>
          </div>

          {/* Top Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {topStats.map((item, idx) => (
              <div key={idx} className="bg-white rounded-[2rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-50 group hover:scale-105 transition-transform duration-300">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${colorMap[item.color].bg} ${colorMap[item.color].text} shadow-inner`}>
                  <item.icon className="w-7 h-7" />
                </div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{item.label}</p>
                <h3 className="text-4xl font-black text-gray-900 tracking-tighter">{item.value}</h3>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Evolution Graph */}
            <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/40 border border-gray-50">
               <div className="flex justify-between items-center mb-10">
                 <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                   <TrendingUp className="w-6 h-6 text-blue-600" />
                   Évolution Mensuelle
                 </h3>
                 <span className="text-xs font-bold text-gray-400 bg-gray-50 px-4 py-1.5 rounded-full uppercase tracking-widest">Derniers 12 mois</span>
               </div>
               
               <div className="relative h-64 w-full flex items-end justify-between px-4 gap-4">
                  {data.evolution && data.evolution.length > 0 ? data.evolution.map((m, i) => {
                    const maxVal = Math.max(...data.evolution.map(x => x.total || 0), 1);
                    const height = ((m.total || 0) / maxVal) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center group relative">
                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded mb-2 whitespace-nowrap">
                          {m.total}
                        </div>
                        <div 
                          className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-xl transition-all duration-700 ease-out group-hover:from-blue-500 group-hover:to-blue-300 shadow-lg shadow-blue-100"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-[10px] font-black text-gray-400 mt-4 uppercase">{m.mois}</span>
                      </div>
                    );
                  }) : (
                    <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-gray-100 rounded-3xl">
                      <p className="text-gray-300 font-bold italic">Pas assez de données pour l'évolution</p>
                    </div>
                  )}
               </div>
            </div>

            {/* Status Distribution */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/40 border border-gray-50">
               <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
                 <PieChart className="w-6 h-6 text-blue-600" />
                 Répartition Statuts
               </h3>
               <div className="space-y-6">
                  {[
                    { label: 'Acceptés', count: data.global?.acceptes || 0, color: 'bg-green-500' },
                    { label: 'En attente', count: data.global?.en_attente || 0, color: 'bg-amber-500' },
                    { label: 'Refusés', count: data.global?.refuses || 0, color: 'bg-red-500' }
                  ].map((s, idx) => (
                    <div key={idx} className="group">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                           <div className={`w-2 h-2 rounded-full ${s.color}`} />
                           <span className="text-xs font-black text-gray-700 uppercase tracking-wider">{s.label}</span>
                        </div>
                        <span className="text-xs font-black text-gray-900">{s.count}</span>
                      </div>
                      <div className="w-full h-3 bg-gray-50 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className={`h-full ${s.color} rounded-full transition-all duration-1000`} 
                          style={{ width: `${data.global?.total > 0 ? (s.count / data.global.total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
               </div>
               <div className="mt-10 p-6 bg-blue-50 rounded-3xl border border-blue-100">
                  <p className="text-xs font-bold text-blue-800 leading-relaxed">
                    💡 <span className="font-black uppercase tracking-tight">Conseil :</span> Votre taux de conversion est de {data.global?.total > 0 ? Math.round((data.global.acceptes / data.global.total) * 100) : 0}%. Optimisez vos critères de sélection !
                  </p>
               </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top Offers List */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/40 border border-gray-50">
               <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
                 <TrendingUp className="w-6 h-6 text-indigo-600" />
                 Offres Populaires
               </h3>
               <div className="space-y-4">
                  {data.topOffres && data.topOffres.map((off, idx) => (
                    <div key={idx} className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-3xl hover:bg-white hover:shadow-lg transition-all group">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-indigo-600 font-black shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                             {idx + 1}
                          </div>
                          <div>
                            <p className="text-sm font-black text-gray-900">{off.titre}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Postulants</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-xl font-black text-indigo-600">{off.total}</p>
                       </div>
                    </div>
                  ))}
                  {(!data.topOffres || data.topOffres.length === 0) && (
                    <p className="text-center text-gray-400 py-10 italic">Aucune donnée d'offre</p>
                  )}
               </div>
            </div>

            {/* Domain Distribution */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/40 border border-gray-50">
               <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
                 <Building2 className="w-6 h-6 text-purple-600" />
                 Par Domaine
               </h3>
               <div className="grid grid-cols-2 gap-4">
                  {data.domaines && data.domaines.map((dom, idx) => (
                    <div key={idx} className="p-6 bg-purple-50/30 border border-purple-50 rounded-3xl text-center group hover:bg-purple-600 transition-all cursor-default">
                       <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-2 group-hover:text-purple-100">{dom.nom}</h4>
                       <p className="text-3xl font-black text-purple-900 group-hover:text-white">{dom.total_offres}</p>
                       <p className="text-[9px] font-bold text-purple-300 uppercase mt-1 group-hover:text-purple-200">Offres</p>
                    </div>
                  ))}
                  {(!data.domaines || data.domaines.length === 0) && (
                    <p className="text-center text-gray-400 col-span-2 py-10 italic">Aucun domaine</p>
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
