import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { 
  DocumentTextIcon, 
  CheckCircleIcon, 
  ExclamationCircleIcon,
  XMarkIcon,
  ArrowDownTrayIcon,
  UserGroupIcon,
  ChatBubbleLeftEllipsisIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { toast, Toaster } from 'react-hot-toast';

export default function RapportsEntreprise() {
  const [rapports, setRapports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRapport, setSelectedRapport] = useState(null);
  const [commentaire, setCommentaire] = useState('');
  const [filter, setFilter] = useState('tous');

  const token = localStorage.getItem('token');

  const fetchRapports = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/rapports/entreprise/recus', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRapports(data.data || []);
      } else {
        toast.error(data.message || 'Erreur lors du chargement');
      }
    } catch (err) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRapports();
  }, []);

  const handleUpdateStatus = async (id, statut) => {
    try {
      const res = await fetch(`http://localhost:5000/api/rapports/entreprise/valider/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          statut: statut,
          commentaire_validation: commentaire
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          statut === 'valide' 
            ? 'Rapport validé avec succès !' 
            : statut === 'corriger' 
            ? 'Rapport renvoyé pour correction.' 
            : 'Rapport rejeté.'
        );
        setSelectedRapport(null);
        setCommentaire('');
        fetchRapports();
      } else {
        toast.error(data.message || 'Erreur lors de la mise à jour');
      }
    } catch (err) {
      toast.error('Erreur de mise à jour');
    }
  };

  const filteredRapports = filter === 'tous' ? rapports : rapports.filter(r => r.statut === filter);

  // Statistiques en temps réel
  const stats = {
    total: rapports.length,
    valides: rapports.filter(r => r.statut === 'valide').length,
    corriger: rapports.filter(r => r.statut === 'corriger').length,
    rejete: rapports.filter(r => r.statut === 'rejete').length,
    soumis: rapports.filter(r => r.statut === 'soumis').length,
  };

  return (
    <div className="min-h-screen bg-gray-50/30">
      <Toaster position="top-right" />
      <Sidebar />
      
      <main className="md:ml-64 pt-28 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          {/* En-tête */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-4">
                <UserGroupIcon className="h-12 w-12 text-indigo-600" />
                Rapports des Stagiaires
              </h1>
              <p className="text-gray-500 font-semibold text-lg mt-1">Consultez, évaluez et validez les livrables de vos stagiaires en temps réel.</p>
            </div>
            
            <button 
              onClick={fetchRapports}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm text-gray-600 font-bold hover:bg-gray-50 hover:shadow transition-all"
            >
              <ArrowPathIcon className="h-5 w-5" />
              Actualiser
            </button>
          </div>

          {/* Statistiques en temps réel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                <DocumentTextIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Reçus</p>
                <h4 className="text-2xl font-black text-gray-900 mt-1">{stats.total}</h4>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                <CheckCircleIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Validés</p>
                <h4 className="text-2xl font-black text-emerald-600 mt-1">{stats.valides}</h4>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
              <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                <ExclamationCircleIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">À Corriger</p>
                <h4 className="text-2xl font-black text-amber-600 mt-1">{stats.corriger}</h4>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
              <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                <XMarkIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Rejetés</p>
                <h4 className="text-2xl font-black text-rose-600 mt-1">{stats.rejete}</h4>
              </div>
            </div>
          </div>

          {/* Barre de filtrage */}
          <div className="flex gap-2 bg-gray-150 p-1.5 rounded-2xl max-w-lg mb-8">
            {['tous', 'soumis', 'valide', 'corriger', 'rejete'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {f === 'corriger' ? 'À Corriger' : f === 'rejete' ? 'Rejeté' : f}
              </button>
            ))}
          </div>

          {/* Liste et Détails */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Liste */}
            <div className="lg:col-span-2 space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map(i => <div key={i} className="h-32 bg-white rounded-3xl animate-pulse" />)}
                </div>
              ) : filteredRapports.length === 0 ? (
                <div className="bg-white p-20 rounded-[3rem] text-center border-4 border-dashed border-gray-100 shadow-sm">
                  <DocumentTextIcon className="h-20 w-20 text-gray-200 mx-auto mb-6" />
                  <p className="text-gray-400 font-black uppercase tracking-widest text-sm">Aucun rapport sous ce filtre</p>
                </div>
              ) : (
                filteredRapports.map((r) => (
                  <div 
                    key={r.id}
                    onClick={() => {
                      setSelectedRapport(r);
                      setCommentaire(r.commentaire_validation || '');
                    }}
                    className={`bg-white p-6 rounded-[2rem] border-2 transition-all cursor-pointer hover:shadow-2xl hover:shadow-gray-200/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${selectedRapport?.id === r.id ? 'border-indigo-600 shadow-xl shadow-gray-200/50' : 'border-gray-50 shadow-sm'}`}
                  >
                    <div className="flex gap-5 items-center">
                      <div className={`p-4 rounded-2xl ${r.statut === 'valide' ? 'bg-emerald-50 text-emerald-600' : r.statut === 'corriger' ? 'bg-amber-50 text-amber-600' : r.statut === 'rejete' ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                        <DocumentTextIcon className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-gray-900 tracking-tight">{r.titre}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 font-semibold mt-1">
                          <span className="text-indigo-500 font-bold uppercase">Stagiaire: {r.prenom} {r.nom}</span>
                          <span className="text-gray-300">•</span>
                          <span>Reçu le {new Date(r.created_at).toLocaleDateString()}</span>
                          {r.offre_titre && (
                            <>
                              <span className="text-gray-300">•</span>
                              <span className="text-gray-400 font-bold">💼 {r.offre_titre}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider self-end md:self-auto ${
                      r.statut === 'valide' ? 'bg-emerald-100 text-emerald-700' : 
                      r.statut === 'corriger' ? 'bg-amber-100 text-amber-700' : 
                      r.statut === 'rejete' ? 'bg-rose-100 text-rose-700' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {r.statut === 'corriger' ? 'À CORRIGER' : r.statut === 'rejete' ? 'REJETÉ' : r.statut}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Détails */}
            <div className="lg:col-span-1">
              {selectedRapport ? (
                <div className="bg-white p-8 rounded-[3rem] shadow-2xl shadow-gray-200/50 border border-gray-50 sticky top-32">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Détails du Rapport</h2>
                    <button 
                      onClick={() => setSelectedRapport(null)}
                      className="p-2 hover:bg-gray-150 rounded-full transition-all text-gray-400"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                   
                  <div className="space-y-6">
                    <a 
                      href={`http://localhost:5000/${selectedRapport.fichier_rapport}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 w-full py-5 bg-indigo-50 text-indigo-700 rounded-2xl font-black border-2 border-indigo-100 border-dashed hover:bg-indigo-100 transition-all text-sm uppercase tracking-wider"
                    >
                      <ArrowDownTrayIcon className="h-5 w-5" />
                      Lire le document
                    </a>

                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Observations & Instructions</label>
                      <textarea 
                        value={commentaire}
                        onChange={(e) => setCommentaire(e.target.value)}
                        disabled={selectedRapport.statut === 'valide'}
                        className="w-full p-5 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:border-indigo-600 outline-none transition-all h-32 font-medium text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder={selectedRapport.statut === 'valide' ? "Ce rapport a été validé. Les observations ne peuvent plus être modifiées." : "Ajoutez vos commentaires pour le stagiaire..."}
                      />
                    </div>

                    {selectedRapport.statut === 'valide' ? (
                      <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-[2rem] text-center shadow-sm">
                        <CheckCircleIcon className="h-8 w-8 text-emerald-600 mx-auto mb-2 animate-pulse" />
                        <p className="text-emerald-800 font-black text-sm uppercase tracking-wider">Rapport Validé avec succès</p>
                        <p className="text-emerald-600 text-xs mt-1.5 font-bold">Ce document a été évalué et validé. Aucune autre modification ou correction n'est autorisée.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3 pt-4 border-t border-gray-100">
                        <button 
                          onClick={() => handleUpdateStatus(selectedRapport.id, 'valide')}
                          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-wider"
                        >
                          Valider le rapport
                        </button>

                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleUpdateStatus(selectedRapport.id, 'corriger')}
                            className="flex-1 py-3 bg-amber-50 text-amber-700 border border-amber-200 rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-amber-100 transition-all"
                          >
                            À Corriger
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(selectedRapport.id, 'rejete')}
                            className="flex-1 py-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-rose-100 transition-all"
                          >
                            Rejeter
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50/50 p-8 rounded-[3rem] border-2 border-dashed border-gray-100 text-center py-32 shadow-sm">
                  <ChatBubbleLeftEllipsisIcon className="h-16 w-16 text-gray-200 mx-auto mb-6" />
                  <p className="text-gray-400 font-black uppercase text-xs tracking-wider">Cliquez sur un rapport stagiaire pour l'évaluer</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
