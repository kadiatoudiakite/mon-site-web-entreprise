import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Users, Eye, CheckCircle, XCircle, Clock, Mail, Phone, Download, Search, Filter, MoreVertical, FileText, Loader2, X, MapPin, GraduationCap, User, FileDown, MessageSquare, Briefcase, ChevronRight } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

export default function Candidatures() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const offreId = queryParams.get('offreId');

  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCand, setSelectedCand] = useState(null);
  const [decisionForm, setDecisionForm] = useState(null); // 'Acceptée' or 'Refusée'
  const [decisionData, setDecisionData] = useState({ date_entretien: '', commentaire: '' });




  const API_URL = `${API_BASE}/api/entreprises/candidatures`;
  const token = localStorage.getItem('token');

  const normalizeAssetPath = (filePath) => {
    if (!filePath) return null;
    let path = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
    if (/^https?:\/\//i.test(path)) return path;
    if (path.startsWith('uploads/')) return `${API_BASE}/${path}`;
    if (path.startsWith('profiles/')) return `${API_BASE}/uploads/${path}`;
    return `${API_BASE}/uploads/profiles/${path}`;
  };

  useEffect(() => {
    fetchCandidatures();
  }, [offreId]);

  const fetchCandidatures = async () => {
    setLoading(true);
    try {
      const url = offreId ? `${API_URL}/recues?offreId=${offreId}` : `${API_URL}/recues`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setCandidatures(data.data);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Erreur lors du chargement des candidatures");
    } finally {
      setLoading(false);
    }
  };

  const openDetails = async (cand) => {
    setSelectedCand(cand);
    setDecisionForm(null);
    setDecisionData({ date_entretien: '', commentaire: '' });



    
    if (cand.statut === 'En attente') {

      try {
        const res = await fetch(`${API_URL}/marquer-vue/${cand.id}`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await res.json();
        if (result.success) {
          setCandidatures(prev => prev.map(c => c.id === cand.id ? { ...c, statut: 'Vue' } : c));
        }
      } catch (err) { console.error(err); }
    }
  };

  const handleStatutChange = async (id, nouveauStatut) => {
    const loadingToast = toast.loading("Mise à jour...");
    try {
      const response = await fetch(`${API_URL}/statut/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          statut: nouveauStatut,
          commentaire: decisionData.commentaire,
          date_entretien: nouveauStatut === 'Acceptée' ? decisionData.date_entretien : null
        })




      });
      const data = await response.json();
      if (data.success) {
        setCandidatures(candidatures.map(cand =>
          cand.id === id ? { ...cand, statut: nouveauStatut } : cand
        ));
        if (selectedCand?.id === id) {
          setSelectedCand({ 
            ...selectedCand, 
            statut: nouveauStatut,
            commentaire_entreprise: decisionData.commentaire,
            date_entretien: nouveauStatut === 'Acceptée' ? decisionData.date_entretien : null
          });
        }

        setDecisionForm(null);
        toast.success(`Candidature ${nouveauStatut}`, { id: loadingToast });



      }
    } catch (error) {
      toast.error("Erreur lors de la mise à jour", { id: loadingToast });
    }
  };

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'Acceptée': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Refusée': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'Vue': return 'bg-sky-100 text-sky-700 border-sky-200';
      case 'En attente': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const filteredCandidatures = candidatures.filter(c => 
    (c.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.poste || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
            <div>
               <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-blue-600 rounded-lg text-white">
                    <Users className="w-5 h-5" />
                 </div>
                 <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                   {offreId ? "Candidats pour l'offre" : "Toutes les candidatures"}
                 </h1>
               </div>
               {offreId && candidatures.length > 0 && (
                 <p className="text-blue-600 font-black text-lg ml-11">
                    <Briefcase className="inline w-5 h-5 mr-2 mb-1" />
                    {candidatures[0].poste}
                 </p>
               )}
            </div>
            
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Rechercher un candidat..." 
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all shadow-sm font-bold"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <Loader2 className="w-16 h-16 text-blue-600 animate-spin mb-6" />
              <p className="text-slate-500 font-black text-xl">Récupération des profils...</p>
            </div>
          ) : filteredCandidatures.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredCandidatures.map((c) => (
                <div key={c.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden hover:shadow-2xl transition-all group flex flex-col">
                   {/* Card Header Profile */}
                   <div className="p-8 pb-0 flex items-start justify-between">
                      <div className="w-24 h-24 rounded-[2rem] bg-slate-100 border-4 border-white shadow-lg overflow-hidden group-hover:scale-105 transition-transform">
                        {c.photo ? (
                          <img src={normalizeAssetPath(c.photo)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl font-black text-slate-300 bg-slate-50">{c.nom.charAt(0)}</div>
                        )}
                      </div>
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black border uppercase tracking-widest ${getStatusBadge(c.statut)}`}>
                        {c.statut}
                      </span>
                   </div>

                   {/* Card Body */}
                   <div className="p-8 pt-6 flex-1">
                      <h3 className="text-xl font-black text-slate-900 mb-1">{c.nom}</h3>
                      <div className="flex items-center gap-2 mb-6">
                        <GraduationCap className="w-4 h-4 text-blue-500" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{c.niveau} • {c.filiere}</span>
                      </div>

                      <div className="space-y-3 mb-8">
                         <div className="flex items-center gap-3 text-slate-500 font-bold text-sm">
                            <Mail className="w-4 h-4 text-slate-300" /> {c.email}
                         </div>
                         <div className="flex items-center gap-3 text-slate-500 font-bold text-sm">
                            <Phone className="w-4 h-4 text-slate-300" /> {c.telephone}
                         </div>
                         <div className="flex items-center gap-3 text-slate-500 font-bold text-sm">
                            <MapPin className="w-4 h-4 text-slate-300" /> {c.commune}, {c.quartier}
                         </div>
                      </div>

                      <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                         <div className="flex gap-2">
                            {c.cv_fichier && <FileText className="w-5 h-5 text-blue-500" />}
                            {c.lettre_motivation && <MessageSquare className="w-5 h-5 text-emerald-500" />}
                         </div>
                         <button 
                           onClick={() => openDetails(c)}
                           className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-slate-200"
                         >
                            Voir Profil <ChevronRight className="w-4 h-4" />
                         </button>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40 text-center bg-white rounded-[3rem] border border-dashed border-slate-200">
              <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-8 border border-slate-100">
                <Users className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">Aucune candidature</h3>
              <p className="text-slate-400 max-w-sm mx-auto font-bold tracking-tight">Il n'y a pas encore de postulants pour cette sélection.</p>
              <button 
                onClick={() => { queryParams.delete('offreId'); window.history.pushState({}, '', location.pathname); fetchCandidatures(); }}
                className="mt-8 text-blue-600 font-black hover:underline"
              >
                Voir toutes les candidatures →
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Details Modal (Existing logic preserved and enhanced) */}
      {selectedCand && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedCand(null)} />
          <div className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
             <div className="bg-slate-900 p-8 sm:p-12 text-white relative">
                <button onClick={() => setSelectedCand(null)} className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
                  <X className="w-6 h-6" />
                </button>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                   <div className="w-32 h-32 rounded-[2.5rem] bg-slate-800 border-4 border-slate-700 overflow-hidden shadow-2xl">
                     {selectedCand.photo ? <img src={normalizeAssetPath(selectedCand.photo)} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-5xl font-black text-slate-600">{selectedCand.nom.charAt(0)}</div>}
                   </div>
                   <div className="text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-3">
                        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border ${getStatusBadge(selectedCand.statut)}`}>{selectedCand.statut}</span>
                        <span className="px-4 py-1 rounded-full bg-white/10 text-white/80 text-[10px] font-black uppercase tracking-[0.2em]">{selectedCand.matricule}</span>
                      </div>
                      <h2 className="text-4xl font-black tracking-tight mb-2">{selectedCand.nom}</h2>
                      <p className="text-blue-400 font-black mb-4">Candidat pour : {selectedCand.poste}</p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 text-slate-400 font-bold">
                        <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-blue-400" /> {selectedCand.email}</div>
                        <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-400" /> {selectedCand.telephone}</div>
                      </div>
                   </div>
                </div>
             </div>
             <div className="flex-1 overflow-y-auto p-8 sm:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                   <div className="lg:col-span-2 space-y-10">
                      <div>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3"><MessageSquare className="w-4 h-4 text-blue-500" /> État de la candidature</h4>
                        <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                          <p className="text-slate-600 leading-relaxed font-medium italic">
                            {selectedCand.statut === 'En attente' 
                              ? "Cette candidature est en cours d'examen. Vous pouvez consulter les documents joints pour prendre une décision." 
                              : `La décision pour cette candidature est : ${selectedCand.statut}.`}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                           <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Localisation</h5>
                           <div className="flex items-center gap-3 text-slate-700 font-bold"><MapPin className="w-5 h-5 text-rose-500" /> {selectedCand.commune}, {selectedCand.quartier}</div>
                        </div>
                        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                           <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Sexe</h5>
                           <div className="flex items-center gap-3 text-slate-700 font-bold"><User className="w-5 h-5 text-sky-500" /> {selectedCand.sexe === 'M' ? 'Masculin' : 'Féminin'}</div>
                        </div>
                      </div>
                   </div>
                   <div className="space-y-8">
                      <div>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Documents joints</h4>
                        <div className="space-y-3">
                          {selectedCand.cv_fichier && (
                            <a href={normalizeAssetPath(selectedCand.cv_fichier)} target="_blank" className="flex items-center justify-between p-4 bg-blue-50 border border-blue-100 rounded-2xl hover:bg-blue-600 hover:text-white transition-all group">
                               <div className="flex items-center gap-3"><FileText className="w-5 h-5 text-blue-600 group-hover:text-white" /><span className="font-black text-sm uppercase tracking-tight">Curriculum Vitae</span></div>
                               <FileDown className="w-5 h-5" />
                            </a>
                          )}
                          {selectedCand.lettre_motivation && selectedCand.lettre_motivation.length > 5 && (
                            <a href={normalizeAssetPath(selectedCand.lettre_motivation)} target="_blank" className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all group">
                               <div className="flex items-center gap-3"><MessageSquare className="w-5 h-5 text-emerald-600 group-hover:text-white" /><span className="font-black text-sm uppercase tracking-tight">Lettre de Motivation</span></div>
                               <FileDown className="w-5 h-5" />
                            </a>
                          )}

                        </div>
                      </div>
                      <div className="pt-8 border-t border-slate-100">
                         <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">
                           {['Acceptée', 'Refusée'].includes(selectedCand.statut) ? 'Décision finale' : 'Décision rapide'}
                         </h4>
                         {['Acceptée', 'Refusée'].includes(selectedCand.statut) ? (
                           <div className="space-y-4">
                              <div className={`p-4 rounded-2xl border flex items-center gap-3 ${selectedCand.statut === 'Acceptée' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
                                {selectedCand.statut === 'Acceptée' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                                <span className="font-black text-xs uppercase tracking-widest">Candidature {selectedCand.statut}</span>
                              </div>
                              {selectedCand.commentaire_entreprise && (
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                   <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Commentaire entreprise</h5>
                                   <p className="text-slate-600 text-xs font-medium italic">"{selectedCand.commentaire_entreprise}"</p>
                                </div>
                              )}
                              {selectedCand.statut === 'Acceptée' && selectedCand.date_entretien && (
                                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-blue-700">
                                   <h5 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Date d'entretien</h5>
                                   <p className="font-bold text-sm">{new Date(selectedCand.date_entretien).toLocaleDateString()}</p>
                                </div>
                              )}

                           </div>
                         ) : decisionForm ? (
                           <div className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-200 animate-in slide-in-from-top-4 duration-300">
                              <h4 className={`text-sm font-black uppercase tracking-tight mb-4 flex items-center gap-2 ${decisionForm === 'Acceptée' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {decisionForm === 'Acceptée' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                Finaliser la décision : {decisionForm}
                              </h4>
                              
                              <div className="space-y-4">
                                 {decisionForm === 'Acceptée' && (
                                    <div>
                                       <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Date d'entretien prévue</label>
                                       <input 
                                          type="date" 
                                          className="w-full mt-1 p-3 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                                          onChange={(e) => setDecisionData({...decisionData, date_entretien: e.target.value})}
                                       />
                                    </div>
                                 )}

                                 <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Commentaire / Justification</label>
                                    <textarea 
                                       className="w-full mt-1 p-3 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
                                       placeholder={decisionForm === 'Acceptée' ? "Un petit mot pour le futur stagiaire..." : "Expliquez brièvement les raisons du refus..."}
                                       onChange={(e) => setDecisionData({...decisionData, commentaire: e.target.value})}
                                    />
                                 </div>
                              </div>

                              <div className="flex gap-2 mt-6">
                                 <button 
                                    onClick={() => handleStatutChange(selectedCand.id, decisionForm)}
                                    className={`flex-1 py-3 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${decisionForm === 'Acceptée' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100' : 'bg-rose-500 hover:bg-rose-600 shadow-rose-100'}`}
                                 >
                                    Envoyer la décision
                                 </button>
                                 <button 
                                    onClick={() => setDecisionForm(null)}
                                    className="px-4 py-3 bg-white text-slate-400 rounded-xl font-black text-xs uppercase border border-slate-200 hover:bg-slate-50"
                                 >
                                    Annuler
                                 </button>
                              </div>
                           </div>
                         ) : (
                           <div className="grid grid-cols-2 gap-4">
                              <button onClick={() => setDecisionForm('Acceptée')} className="py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100">Accepter</button>
                              <button onClick={() => setDecisionForm('Refusée')} className="py-4 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-600 transition-all shadow-lg shadow-rose-100">Refuser</button>
                           </div>
                         )}



                      </div>

                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
