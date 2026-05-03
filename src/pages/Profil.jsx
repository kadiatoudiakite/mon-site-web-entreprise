import { useState, useEffect } from 'react';
import { 
  Mail, Phone, MapPin, Building2, Calendar, Edit2, Save, X, Camera, Globe, Loader2, CheckCircle, ShieldCheck
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';

export default function ProfilEntreprise() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profil, setProfil] = useState({
    id: '',
    nom: '',
    sigle: '',
    logo: '',
    commune: '',
    quartier: '',
    telephone: '',
    email: '',
    description: '',
    domaine_id: '',
    domaine_nom: '',
    id_universite: null,
    created_at: '',
  });

  const [domains, setDomains] = useState([]);
  const [editData, setEditData] = useState({});
  const [previewLogo, setPreviewLogo] = useState(null);

  const getEnterpriseId = () => {
    const data = localStorage.getItem('entreprise');
    return data ? JSON.parse(data).id : null;
  };

  const getToken = () => localStorage.getItem('token');

  // Configuration Axios globale pour ce composant
  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: { Authorization: `Bearer ${getToken()}` }
  });

  const fetchProfil = async () => {
    const id = getEnterpriseId();
    if (!id) {
      toast.error("Non identifié");
      setLoading(false);
      return;
    }

    try {
      // Charger le profil et les domaines en parallèle
      const [profilRes, domainsRes] = await Promise.all([
        api.get(`/profil-entreprise/${id}`),
        api.get('/publications/domaines')
      ]);

      const data = profilRes.data.data;
      setProfil(data);
      setEditData(data);
      if (domainsRes.data.success) {
        setDomains(domainsRes.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Impossible de charger votre profil");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfil();
  }, []);

  const handleSaveChanges = async () => {
    if (!editData.nom || editData.nom.trim().length < 2) {
      return toast.error("Le nom de l'entreprise est obligatoire");
    }
    if (!editData.domaine_id) {
      return toast.error("Veuillez sélectionner un domaine d'activité");
    }

    setSaving(true);
    try {
      // On ne construit que l'objet avec les données nécessaires attendues par le backend
      const dataToSend = {
        nom: editData.nom?.trim(),
        sigle: editData.sigle?.trim(),
        logo: editData.logo, // base64
        commune: editData.commune?.trim(),
        quartier: editData.quartier?.trim(),
        telephone: editData.telephone?.trim(),
        email: editData.email?.toLowerCase().trim(),
        description: editData.description?.trim(),
        domaine_id: parseInt(editData.domaine_id)
      };

      const response = await api.put(`/profil-entreprise/${profil.id}`, dataToSend);
      
      if (response.data.success) {
        setProfil(response.data.data);
        setEditData(response.data.data); // Synchroniser l'état d'édition
        setIsEditing(false);
        setPreviewLogo(null);
        toast.success("Profil mis à jour avec succès !");
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || "Erreur lors de la sauvegarde";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewLogo(reader.result);
        setEditData({ ...editData, logo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
        <p className="text-gray-500 font-medium animate-pulse">Chargement de votre espace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <Sidebar />
      
      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          {/* Dashboard Header */}
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Mon Profil</h1>
              <p className="text-gray-400 font-medium mt-1">Gérez l'identité et les informations de votre entreprise</p>
            </div>
            
            <button
              onClick={() => {
                if (isEditing) {
                  setEditData(profil);
                  setPreviewLogo(null);
                  setIsEditing(false);
                } else {
                  setIsEditing(true);
                }
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all duration-300 shadow-lg ${
                isEditing 
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
              }`}
            >
              {isEditing ? <X className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
              {isEditing ? 'Annuler' : 'Modifier le profil'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Sidebar - Logo & Key Stats */}
            <div className="space-y-8">
              <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 text-center border border-gray-100 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-2 premium-gradient" />
                
                <div className="relative inline-block mt-4">
                  <div className="w-40 h-40 rounded-[2rem] overflow-hidden border-4 border-gray-50 shadow-2xl bg-white mx-auto transition-transform duration-500 group-hover:scale-105">
                    <img 
                      src={previewLogo || profil.logo || "/images/default-company.jpg"} 
                      alt={profil.nom}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {isEditing && (
                    <label className="absolute -bottom-2 -right-2 bg-indigo-600 p-3 rounded-2xl shadow-xl cursor-pointer hover:bg-indigo-700 transition-all hover:scale-110 active:scale-95">
                      <Camera className="w-5 h-5 text-white" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleLogoChange}
                      />
                    </label>
                  )}
                </div>

                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-gray-900 leading-tight">
                    {profil.nom}
                  </h2>
                  {profil.sigle && (
                    <span className="inline-block mt-2 px-4 py-1 bg-indigo-50 text-indigo-600 text-sm font-bold rounded-full">
                      {profil.sigle}
                    </span>
                  )}
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50 space-y-4">
                   <div className="flex items-center gap-3 text-gray-600 text-sm font-medium">
                      <ShieldCheck className="w-5 h-5 text-green-500" />
                      <span>Compte vérifié</span>
                   </div>
                   <div className="flex items-center gap-3 text-gray-600 text-sm font-medium">
                      <Calendar className="w-5 h-5 text-indigo-500" />
                      <span>Inscrit le {new Date(profil.created_at).toLocaleDateString()}</span>
                   </div>
                </div>
              </div>

              <div className="premium-gradient rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-200 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                <Globe className="w-10 h-10 mb-6 opacity-80" />
                <h3 className="text-xl font-bold mb-2">Visibilité</h3>
                <p className="text-indigo-100 text-sm leading-relaxed">
                  Votre profil est visible par les étudiants de l'université partenaire. Assurez-vous qu'il est complet pour attirer les meilleurs talents.
                </p>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 overflow-hidden border border-gray-100">
                <div className="px-10 py-10">
                  {!isEditing ? (
                    <div className="space-y-12">
                      {/* Section Bio */}
                      <div>
                        <div className="flex items-center gap-2 mb-6">
                           <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                           <h3 className="text-xl font-bold text-gray-900 uppercase tracking-wider text-sm">À propos de nous</h3>
                        </div>
                        <p className="text-gray-600 leading-relaxed text-lg italic">
                          "{profil.description || "Présentez votre entreprise ici pour susciter l'intérêt des candidats..."}"
                        </p>
                      </div>

                      {/* Info Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <DisplayItem icon={Mail} label="Email Professionnel" value={profil.email} />
                        <DisplayItem icon={Phone} label="Téléphone" value={profil.telephone} />
                        <DisplayItem icon={MapPin} label="Siège Social" value={`${profil.quartier ? profil.quartier + ', ' : ''}${profil.commune}`} />
                        <DisplayItem icon={Building2} label="Domaine d'Activité" value={profil.domaine_nom} />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputPremium 
                          label="Nom Commercial" 
                          value={editData.nom} 
                          onChange={(v) => setEditData({...editData, nom: v})} 
                        />
                        <InputPremium 
                          label="Sigle" 
                          value={editData.sigle} 
                          onChange={(v) => setEditData({...editData, sigle: v})} 
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputPremium 
                          label="Email de contact" 
                          type="email"
                          value={editData.email} 
                          onChange={(v) => setEditData({...editData, email: v})} 
                        />
                        <InputPremium 
                          label="Numéro de téléphone" 
                          type="tel"
                          value={editData.telephone} 
                          onChange={(v) => setEditData({...editData, telephone: v})} 
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputPremium 
                          label="Commune" 
                          value={editData.commune} 
                          onChange={(v) => setEditData({...editData, commune: v})} 
                        />
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-gray-700 ml-2">Domaine d'Activité</label>
                          <select
                            value={editData.domaine_id}
                            onChange={(e) => setEditData({ ...editData, domaine_id: e.target.value })}
                            className="input-premium appearance-none bg-gray-50/50"
                          >
                            <option value="">Sélectionner...</option>
                            {domains.map(d => (
                              <option key={d.id} value={d.id}>{d.nom}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputPremium 
                          label="Quartier" 
                          value={editData.quartier} 
                          onChange={(v) => setEditData({...editData, quartier: v})} 
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 ml-2">Présentation détaillée</label>
                        <textarea
                          value={editData.description}
                          onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                          rows={6}
                          className="w-full px-6 py-5 bg-gray-50/50 border border-gray-200 rounded-3xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all resize-none min-h-[160px]"
                          placeholder="Décrivez votre vision, vos missions et votre culture..."
                        />
                      </div>

                      <div className="flex justify-end pt-4">
                        <button
                          onClick={handleSaveChanges}
                          disabled={saving}
                          className="btn-premium flex items-center gap-3"
                        >
                          {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                          {saving ? "Sauvegarde..." : "Enregistrer les modifications"}
                        </button>
                      </div>
                    </div>
                  )}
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

/* Helper Components */
const DisplayItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-4 p-6 rounded-3xl bg-gray-50/50 border border-gray-100 hover:border-indigo-100 transition-colors group">
    <div className="p-3 bg-white rounded-2xl shadow-sm text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-gray-800 font-semibold">{value || 'Non renseigné'}</p>
    </div>
  </div>
);

const InputPremium = ({ label, value, onChange, type = "text" }) => (
  <div className="space-y-2">
    <label className="text-sm font-bold text-gray-700 ml-2">{label}</label>
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="input-premium"
    />
  </div>
);