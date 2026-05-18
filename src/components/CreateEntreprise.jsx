import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { Building2, Mail, Briefcase, AlignLeft, Save, ArrowLeft, Loader2 } from "lucide-react";

const API_URL = "http://localhost:5000/api/entreprises";

export default function CreateEntreprise() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [domaineId, setDomaineId] = useState("");
  const [description, setDescription] = useState("");
  const [domaines, setDomaines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingDomaines, setFetchingDomaines] = useState(true);

  useEffect(() => {
    fetchDomaines();
  }, []);

  const fetchDomaines = async () => {
    try {
      const res = await axios.get(`${API_URL}/domaines/all`);
      if (res.data.success) {
        setDomaines(res.data.data);
        
        // Gérer le pré-remplissage après le chargement des domaines
        if (location.state?.prefill) {
          const { nom, email, domaine, description } = location.state.prefill;
          if (nom) setNom(nom);
          if (email) setEmail(email);
          if (description) setDescription(description);
          
          // Tenter de trouver le domaine correspondant dans la liste
          if (domaine) {
            const found = res.data.data.find(d => 
              d.nom.toLowerCase().includes(domaine.toLowerCase()) || 
              domaine.toLowerCase().includes(d.nom.toLowerCase())
            );
            if (found) setDomaineId(found.id);
          }
        }
      }
    } catch (err) {
      toast.error("Impossible de charger les domaines d'activité");
    } finally {
      setFetchingDomaines(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nom || !email || !domaineId) {
      toast.error("Le nom, l'email et le domaine sont obligatoires");
      return;
    }

    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      const res = await axios.post(API_URL, { 
        nom: nom.trim(), 
        email: email.toLowerCase().trim(), 
        domaine_id: parseInt(domaineId), 
        description 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        toast.success("Entreprise créée avec succès !");
        // Optionnel : redirection vers la liste des entreprises après succès
        setTimeout(() => navigate('/entreprises'), 2000);
      }
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Erreur lors de la création";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <Toaster position="top-center" reverseOrder={false} />
      
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition mb-6 font-medium"
        >
          <ArrowLeft size={20} /> Retour
        </button>

        <div className="bg-white shadow-2xl shadow-gray-200/50 rounded-[2.5rem] overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-8 text-white">
            <h1 className="text-3xl font-black tracking-tight mb-2">Nouvelle Entreprise</h1>
            <p className="text-purple-100 opacity-90 font-medium">
              {location.state?.prefill 
                ? "Finalisez l'inscription suite à la demande de partenariat." 
                : "Enregistrez manuellement un nouveau partenaire entreprise."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              {/* Colonne Gauche */}
              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-black text-gray-700 uppercase tracking-wider mb-2">
                    <Building2 size={16} className="text-purple-500" /> Nom de l'organisation
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Ivoire Tech SAS"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all duration-300 font-medium text-gray-800"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-black text-gray-700 uppercase tracking-wider mb-2">
                    <Mail size={16} className="text-purple-500" /> Email de contact
                  </label>
                  <input
                    type="email"
                    placeholder="partenaire@entreprise.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all duration-300 font-medium text-gray-800"
                  />
                </div>
              </div>

              {/* Colonne Droite */}
              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-black text-gray-700 uppercase tracking-wider mb-2">
                    <Briefcase size={16} className="text-purple-500" /> Domaine d'activité
                  </label>
                  <div className="relative">
                    <select
                      value={domaineId}
                      onChange={(e) => setDomaineId(e.target.value)}
                      disabled={fetchingDomaines}
                      className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-purple-500 outline-none transition-all duration-300 font-medium text-gray-800 appearance-none disabled:opacity-50"
                    >
                      <option value="">Sélectionner un domaine</option>
                      {domaines.map(d => (
                        <option key={d.id} value={d.id}>{d.nom}</option>
                      ))}
                    </select>
                    {fetchingDomaines && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <Loader2 className="animate-spin text-purple-500" size={18} />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-black text-gray-700 uppercase tracking-wider mb-2">
                    <AlignLeft size={16} className="text-purple-500" /> Description / Notes
                  </label>
                  <textarea
                    placeholder="Quelques mots sur l'entreprise..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-purple-500 outline-none transition-all duration-300 font-medium text-gray-800 min-h-[115px] resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-6 border-t border-gray-100 gap-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-8 py-4 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 transition active:scale-95"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-purple-200 hover:shadow-purple-300 hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Save size={20} />
                )}
                CONFIRMER LA CRÉATION
              </button>
            </div>
          </form>
        </div>
        
        <p className="text-center text-gray-400 text-xs mt-8 font-medium">
          Note: Un mot de passe sécurisé sera généré automatiquement et devra être transmis au partenaire.
        </p>
      </div>
    </div>
  );
}