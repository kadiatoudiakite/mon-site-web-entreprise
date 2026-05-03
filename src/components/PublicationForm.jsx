import { useState, useEffect } from 'react';
import { Loader2, X, Upload, FileText } from 'lucide-react';

export default function PublicationForm({ isOpen, onClose, editingPublication, onSuccess }) {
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
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Récupérer le token depuis localStorage
  const getToken = () => localStorage.getItem('token');

  // Fetch domains
  const fetchDomains = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/universites/domaines');
      const data = await response.json();

      if (Array.isArray(data)) {
        setDomains(data);
      } else if (data.success && Array.isArray(data.data)) {
        setDomains(data.data);
      } else {
        setDomains([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des domaines:', error);
      setDomains([]);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDomains();

      if (editingPublication) {
        setFormData({
          titre: editingPublication.titre || '',
          description: editingPublication.description || '',
          duree: editingPublication.duree || '',
          dateDebut: editingPublication.date_debut ? editingPublication.date_debut.slice(0, 10) : '',
          dateFin: editingPublication.date_fin ? editingPublication.date_fin.slice(0, 10) : '',
          id_domaine: editingPublication.id_domaine ? String(editingPublication.id_domaine) : '',
          fichier: null,
        });
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingPublication]);

  const resetForm = () => {
    setFormData({
      titre: '',
      description: '',
      duree: '',
      dateDebut: '',
      dateFin: '',
      id_domaine: '',
      fichier: null,
    });
    setError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, fichier: file }));
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFormData(prev => ({ ...prev, fichier: e.dataTransfer.files[0] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const apiUrl = editingPublication
      ? `http://localhost:5000/api/publications/${editingPublication.id}`
      : 'http://localhost:5000/api/publications';
    const method = editingPublication ? 'PUT' : 'POST';

    try {
      const body = new FormData();
      body.append('titre', formData.titre);
      body.append('description', formData.description);
      body.append('duree', formData.duree);
      body.append('date_debut', formData.dateDebut);
      body.append('date_fin', formData.dateFin);
      body.append('id_domaine', formData.id_domaine);
      if (formData.fichier) {
        body.append('fichier', formData.fichier);
      }

      const response = await fetch(apiUrl, {
        method,
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body,
      });

      const data = await response.json();
      if (data.success) {
        onSuccess();
        onClose();
        resetForm();
      } else {
        setError(data.message || 'Erreur lors de l\'envoi du formulaire');
      }
    } catch (error) {
      console.error('Erreur envoi publication:', error);
      setError('Erreur réseau lors de l\'envoi du formulaire');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in-0 zoom-in-95 duration-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-6 flex justify-between items-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              {editingPublication ? (
                <>
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    ✏️
                  </div>
                  Modifier l'offre
                </>
              ) : (
                <>
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    ➕
                  </div>
                  Nouvelle offre de stage
                </>
              )}
            </h2>
            <p className="text-white/80 text-sm mt-1">
              {editingPublication ? 'Modifiez les détails de votre offre' : 'Créez une nouvelle opportunité de stage'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white/20 p-2 rounded-xl transition-all duration-200 hover:scale-110 relative z-10"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs">⚠️</span>
            </div>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Titre */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
              Titre du stage *
            </label>
            <input
              type="text"
              name="titre"
              value={formData.titre}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
              placeholder="ex: Développeur Full Stack - React & Node.js"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows={5}
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white resize-y"
              placeholder="Décrivez le stage, les missions, le profil recherché, les compétences requises..."
            />
          </div>

          {/* Domaine */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
              Domaine *
            </label>
            <select
              name="id_domaine"
              value={formData.id_domaine}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
            >
              <option value="">Sélectionner un domaine</option>
              {domains.map((domain) => (
                <option key={domain.id} value={domain.id}>
                  {domain.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Durée + Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Durée *
              </label>
              <input
                type="text"
                name="duree"
                value={formData.duree}
                onChange={handleInputChange}
                required
                placeholder="ex: 6 mois"
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                Date de début *
              </label>
              <input
                type="date"
                name="dateDebut"
                value={formData.dateDebut}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                Date de fin *
              </label>
              <input
                type="date"
                name="dateFin"
                value={formData.dateFin}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
              />
            </div>
          </div>

          {/* Fichier */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
              Fichier joint (optionnel)
            </label>
            <div
              className={`relative border-2 border-dashed rounded-2xl p-6 transition-all duration-200 ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-300 hover:border-gray-400 bg-gray-50/50 hover:bg-white'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.webp"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  {formData.fichier ? (
                    <FileText className="w-6 h-6 text-green-500" />
                  ) : (
                    <Upload className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                {formData.fichier ? (
                  <div>
                    <p className="text-sm font-medium text-gray-700">{formData.fichier.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(formData.fichier.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Glissez-déposez votre fichier ici ou cliquez pour sélectionner
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, DOC, DOCX, TXT, JPG, PNG, GIF, WEBP (max 10 Mo)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3.5 border border-gray-300 rounded-2xl font-medium hover:bg-gray-50 transition-all duration-200 hover:shadow-md"
              disabled={submitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-2xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-70 flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {editingPublication ? 'Modification...' : 'Publication...'}
                </>
              ) : editingPublication ? (
                'Enregistrer les modifications'
              ) : (
                'Publier l\'offre de stage'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}