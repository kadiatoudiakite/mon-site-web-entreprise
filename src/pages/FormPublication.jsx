import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, ArrowLeft, Upload, FileText, CheckCircle2, AlertTriangle, Calendar, Briefcase, Info } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

export default function FormPublication() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    duree: '',
    dateDebut: '',
    dateFin: '',
    id_domaine: '',
    fichier: null,
  });

  const [domains, setDomains] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [dragActive, setDragActive] = useState(false);

  const getToken = () => localStorage.getItem('token');
  
  const fetchDomains = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/publications/domaines');
      const data = await response.json();

      if (response.ok && data && data.success) {
        setDomains(Array.isArray(data.data) ? data.data : []);
      } else {
        console.error('Erreur récupération domaines:', data);
        toast.error(data.message || 'Impossible de charger les domaines');
        setDomains([]);
      }
    } catch (error) {
      console.error('Erreur domaines:', error);
      toast.error('Erreur réseau lors de la récupération des domaines');
      setDomains([]);
    }
  };

  const fetchPublication = async () => {
    if (!id) return;
    try {
      const response = await fetch(`http://localhost:5000/api/publications/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await response.json();
      if (data.success) {
        const pub = data.data;
        setFormData({
          titre: pub.titre || '',
          description: pub.description || '',
          duree: pub.duree || '',
          dateDebut: pub.date_debut ? pub.date_debut.slice(0, 10) : '',
          dateFin: pub.date_fin ? pub.date_fin.slice(0, 10) : '',
          id_domaine: pub.id_domaine ? String(pub.id_domaine) : '',
          fichier: null,
        });
      }
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDomains();
    if (isEditing) fetchPublication();
    else setLoading(false);
  }, [id]);

  const validateForm = () => {
    const errors = [];
    if (!formData.titre || formData.titre.trim().length < 3) errors.push("Le titre doit avoir au moins 3 caractères");
    if (!formData.description || formData.description.trim().length < 10) errors.push("La description doit avoir au moins 10 caractères");
    if (!formData.duree || formData.duree.trim().length === 0) errors.push("La durée est obligatoire");
    if (!formData.id_domaine) errors.push("Le domaine est obligatoire");
    if (!formData.dateDebut || !formData.dateFin) {
      errors.push("Les dates de début et fin sont obligatoires");
    } else {
      const start = new Date(formData.dateDebut);
      const end = new Date(formData.dateFin);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (start < today) errors.push("La date de début ne peut pas être dans le passé");
      if (end <= start) errors.push("La date de fin doit être après la date de début");
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      errors.forEach(err => toast.error(err));
      return;
    }

    setSubmitting(true);

    const apiUrl = isEditing
      ? `http://localhost:5000/api/publications/${id}`
      : 'http://localhost:5000/api/publications';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const body = new FormData();
      // On s'assure que les noms correspondent exactement aux attentes du backend
      body.append('titre', formData.titre.trim());
      body.append('description', formData.description.trim());
      body.append('duree', formData.duree.trim());
      body.append('date_debut', formData.dateDebut);
      body.append('date_fin', formData.dateFin);
      body.append('id_domaine', formData.id_domaine);
      
      if (formData.fichier) {
        body.append('fichier', formData.fichier);
      }

      const response = await fetch(apiUrl, {
        method,
        headers: { Authorization: `Bearer ${getToken()}` },
        body,
      });

      const data = await response.json();
      if (data.success) {
        toast.success(isEditing ? 'Offre modifiée avec succès' : 'Offre publiée avec succès !');
        setTimeout(() => navigate('/dashboard/publication'), 1500);
      } else {
        if (data.errors) {
          data.errors.forEach(err => toast.error(err));
        } else {
          toast.error(data.message || "Erreur lors de la publication");
        }
      }
    } catch (error) {
      toast.error('Erreur réseau : Vérifiez votre connexion au serveur');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
        <p className="text-gray-500 font-medium">Préparation du formulaire...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-20 px-6 lg:px-10">
        <div className="max-w-4xl mx-auto">
          {/* Top Bar */}
          <div className="flex items-center gap-6 mb-10">
            <button
              onClick={() => navigate('/dashboard/publication')}
              className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors border border-gray-100 group"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                {isEditing ? "Modifier l'offre" : "Nouvelle publication"}
              </h1>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Étape de publication</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Form Fields */}
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-10 border border-gray-100 space-y-8">
                   <div className="flex items-center gap-3 mb-2">
                      <Briefcase className="w-6 h-6 text-indigo-600" />
                      <h2 className="text-xl font-bold text-gray-800">Détails de l'offre</h2>
                   </div>

                   <InputGroup label="Titre du stage" help="ex: Développeur React Junior">
                      <input
                        type="text"
                        required
                        value={formData.titre}
                        onChange={(e) => setFormData({...formData, titre: e.target.value})}
                        className="input-premium"
                        placeholder="Soyez précis et accrocheur"
                      />
                   </InputGroup>

                   <InputGroup label="Missions & Profil recherché">
                      <textarea
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows={8}
                        className="w-full px-6 py-5 bg-gray-50/50 border border-gray-200 rounded-[2rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all resize-none"
                        placeholder="Décrivez les objectifs du stage et les compétences attendues..."
                      />
                   </InputGroup>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputGroup label="Domaine">
                        <select
                          required
                          value={formData.id_domaine}
                          onChange={(e) => setFormData({...formData, id_domaine: e.target.value})}
                          className="input-premium appearance-none bg-gray-50/50"
                        >
                          <option value="">Sélectionner...</option>
                          {domains.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
                        </select>
                      </InputGroup>
                      <InputGroup label="Durée" help="ex: 6 mois">
                        <input
                          type="text"
                          required
                          value={formData.duree}
                          onChange={(e) => setFormData({...formData, duree: e.target.value})}
                          className="input-premium"
                        />
                      </InputGroup>
                   </div>
                </div>
              </div>

              {/* Sidebar: Dates & File */}
              <div className="space-y-8">
                 <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 border border-gray-100 space-y-8">
                    <div className="flex items-center gap-3">
                       <Calendar className="w-6 h-6 text-indigo-600" />
                       <h2 className="text-lg font-bold text-gray-800">Calendrier</h2>
                    </div>

                    <InputGroup label="Date de début">
                      <input
                        type="date"
                        required
                        value={formData.dateDebut}
                        onChange={(e) => setFormData({...formData, dateDebut: e.target.value})}
                        className="input-premium py-3 px-4 text-sm"
                      />
                    </InputGroup>

                    <InputGroup label="Date de fin">
                      <input
                        type="date"
                        required
                        value={formData.dateFin}
                        onChange={(e) => setFormData({...formData, dateFin: e.target.value})}
                        className="input-premium py-3 px-4 text-sm"
                      />
                    </InputGroup>
                 </div>

                 <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                       <Upload className="w-6 h-6 text-indigo-600" />
                       <h2 className="text-lg font-bold text-gray-800">Pièce jointe</h2>
                    </div>

                    <div
                      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        if (e.dataTransfer.files?.[0]) setFormData({...formData, fichier: e.dataTransfer.files[0]});
                      }}
                      className={`relative border-2 border-dashed rounded-3xl p-6 transition-all text-center ${
                        dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-gray-50/50 hover:bg-white'
                      }`}
                    >
                      <input
                        type="file"
                        onChange={(e) => setFormData({...formData, fichier: e.target.files[0]})}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      {formData.fichier ? (
                        <div className="space-y-2">
                           <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto" />
                           <p className="text-xs font-bold text-gray-700 truncate">{formData.fichier.name}</p>
                           <button type="button" className="text-[10px] text-red-500 font-bold uppercase tracking-widest">Remplacer</button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                           <Upload className="w-8 h-8 text-gray-300 mx-auto" />
                           <p className="text-xs text-gray-500 font-medium">PDF, DOC, PNG (max 10MB)</p>
                        </div>
                      )}
                    </div>
                 </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between bg-white rounded-[2.5rem] p-6 shadow-xl shadow-gray-200/50 border border-gray-100">
               <div className="flex items-center gap-2 text-gray-400 text-sm font-medium ml-4">
                  <Info className="w-4 h-4" />
                  <span>Tous les champs marqués d'une * sont obligatoires</span>
               </div>
               <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/publication')}
                    className="px-8 py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-premium flex items-center gap-3 min-w-[200px] justify-center"
                  >
                    {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6" />}
                    {submitting ? "Envoi..." : isEditing ? "Enregistrer" : "Publier l'offre"}
                  </button>
               </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}

const InputGroup = ({ label, children, help }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center ml-2">
      <label className="text-sm font-bold text-gray-700">{label} *</label>
      {help && <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{help}</span>}
    </div>
    {children}
  </div>
);
