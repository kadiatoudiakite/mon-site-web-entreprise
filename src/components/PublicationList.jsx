import { useState } from 'react';
import { Calendar, Download, Edit2, Trash2, Eye, Share2, Heart, MessageCircle, MapPin, Clock } from 'lucide-react';

export default function PublicationList({ publications, onEdit, onDelete, onView, loading }) {
  const [likedPublications, setLikedPublications] = useState(new Set());

  const handleLike = (id) => {
    setLikedPublications(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleShare = async (publication) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: publication.titre,
          text: publication.description,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Erreur partage:', error);
      }
    } else {
      // Fallback: copier l'URL
      navigator.clipboard.writeText(window.location.href);
      alert('Lien copié dans le presse-papiers !');
    }
  };

  const handleDownload = (filename) => {
    if (!filename) return;
    window.open(`http://localhost:5000/api/publications/download/${filename}`, '_blank');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-3xl shadow-lg p-6 animate-pulse">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-gray-200 rounded-2xl flex-shrink-0"></div>
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-gray-200 rounded-lg w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="flex gap-4 pt-2">
                  <div className="h-8 bg-gray-200 rounded-full w-20"></div>
                  <div className="h-8 bg-gray-200 rounded-full w-16"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (publications.length === 0) {
    return (
      <div className="bg-white rounded-3xl shadow-lg p-16 text-center">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Aucune publication</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Vous n'avez pas encore créé d'offres de stage. Créez votre première offre pour commencer à attirer des candidats talentueux !
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {publications.map((pub) => (
        <div
          key={pub.id}
          className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
        >
          {/* Header avec avatar et infos principales */}
          <div className="p-6 pb-4">
            <div className="flex items-start gap-4">
              {/* Avatar de l'entreprise */}
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <span className="text-white font-bold text-lg">
                  {pub.titre.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Contenu principal */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                      {pub.titre}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                      {pub.description}
                    </p>
                  </div>

                  {/* Actions principales */}
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => onView(pub)}
                      className="p-2 hover:bg-blue-50 text-blue-600 rounded-xl transition-colors"
                      title="Voir les détails"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onEdit(pub)}
                      className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-xl transition-colors"
                      title="Modifier"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onDelete(pub.id)}
                      className="p-2 hover:bg-red-50 text-red-600 rounded-xl transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Métadonnées */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {formatDate(pub.date_debut)} → {formatDate(pub.date_fin)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {pub.duree}
                  </span>

                  {pub.fichier && (
                    <button
                      onClick={() => handleDownload(pub.fichier)}
                      className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Télécharger le fichier
                    </button>
                  )}
                </div>

                {/* Tags et domaine */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3 py-1 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 font-medium rounded-full text-xs">
                    {pub.domaine_nom || 'Domaine non spécifié'}
                  </span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 font-medium rounded-full text-xs">
                    Stage disponible
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer avec actions sociales */}
          <div className="px-6 pb-6">
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => handleLike(pub.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 ${
                    likedPublications.has(pub.id)
                      ? 'bg-red-50 text-red-600'
                      : 'hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${likedPublications.has(pub.id) ? 'fill-current' : ''}`} />
                  <span className="text-sm font-medium">
                    {likedPublications.has(pub.id) ? 'Aimé' : 'Aimer'}
                  </span>
                </button>

                <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-gray-600 rounded-xl transition-all duration-200">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Commenter</span>
                </button>

                <button
                  onClick={() => handleShare(pub)}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-gray-600 rounded-xl transition-all duration-200"
                >
                  <Share2 className="w-5 h-5" />
                  <span className="text-sm font-medium">Partager</span>
                </button>
              </div>

              <div className="text-xs text-gray-400">
                Créé le {formatDate(pub.created_at)}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}