import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Calendar, Clock, Users, Heart, MessageCircle, Loader2, Briefcase, Send } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { toast, Toaster } from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

export default function PublicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pub, setPub] = useState(null);
  const [comments, setComments] = useState([]);
  const [stats, setStats] = useState({ likes: 0, comments: 0 });
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const [pubRes, commentsRes, statsRes] = await Promise.all([
          fetch(`${API_BASE}/api/publications/${id}`, {
            headers: { Authorization: `Bearer ${getToken()}` }
          }),
          fetch(`${API_BASE}/api/publications/${id}/commentaires`, {
            headers: { Authorization: `Bearer ${getToken()}` }
          }),
          fetch(`${API_BASE}/api/publications/${id}/stats`, {
            headers: { Authorization: `Bearer ${getToken()}` }
          })
        ]);

        const pubData = await pubRes.json();
        const commentsData = await commentsRes.json();
        const statsData = await statsRes.json();

        if (pubData.success) {
          setPub(pubData.data);
        }
        if (commentsData.success) setComments(commentsData.data || []);
        if (statsData.success) setStats(statsData.data);
      } catch (err) {
        toast.error("Impossible de charger les détails");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handlePostComment = async () => {
    if (!commentText.trim()) {
      toast.error('Le commentaire ne peut pas être vide');
      return;
    }

    setPostingComment(true);
    try {
      const response = await fetch(`${API_BASE}/api/publications/${id}/commentaires`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ contenu: commentText.trim() })
      });

      const data = await response.json();
      if (data.success) {
        setCommentText('');
        // Reload comments
        const commentsRes = await fetch(`${API_BASE}/api/publications/${id}/commentaires`, {
          headers: { Authorization: `Bearer ${getToken()}` }
        });
        const commentsData = await commentsRes.json();
        if (commentsData.success) {
          setComments(commentsData.data || []);
          setStats(prev => ({ ...prev, comments: prev.comments + 1 }));
        }
        toast.success('Commentaire ajouté');
      } else {
        toast.error(data.message || 'Erreur lors de l\'ajout du commentaire');
      }
    } catch (error) {
      toast.error('Erreur de connexion');
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!pub) return <div>Publication non trouvée</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster position="top-right" />
      <Sidebar />

      <main className="md:ml-64 pt-28 pb-12 px-6 lg:px-10">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/dashboard/publication')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 font-medium"
          >
            <ArrowLeft className="w-5 h-5" /> Retour aux publications
          </button>

          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            {/* Hero Image */}
            <div className="h-80 bg-slate-900 relative">
              {pub.fichier && /\.(jpg|jpeg|png)$/i.test(pub.fichier) ? (
                <img
                  src={`${API_BASE}/uploads/${pub.fichier}`}
                  alt={pub.titre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Briefcase className="w-24 h-24 text-white/20" />
                </div>
              )}
            </div>

            <div className="p-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">{pub.titre}</h1>
                  <p className="text-blue-600 font-semibold mt-1">{pub.domaine_nom}</p>
                </div>
                <span className="px-5 py-2 bg-emerald-100 text-emerald-700 rounded-2xl text-sm font-bold">
                  {pub.statut}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-6 mb-10 text-sm">
                <div className="bg-slate-50 p-5 rounded-2xl">
                  <Clock className="w-5 h-5 text-slate-400 mb-2" />
                  <p className="font-medium">Durée</p>
                  <p className="text-lg font-semibold">{pub.duree}</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl">
                  <Calendar className="w-5 h-5 text-slate-400 mb-2" />
                  <p className="font-medium">Début</p>
                  <p className="text-lg font-semibold">{new Date(pub.date_debut).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl">
                  <Calendar className="w-5 h-5 text-slate-400 mb-2" />
                  <p className="font-medium">Fin</p>
                  <p className="text-lg font-semibold">{new Date(pub.date_fin).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>

              <div className="prose max-w-none text-slate-700 mb-12">
                <h3 className="text-xl font-semibold mb-4">Description</h3>
                <p className="leading-relaxed whitespace-pre-line">{pub.description}</p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 border-t border-b py-6 mb-10">
                <div className="flex items-center gap-3 text-xl">
                  <Heart className="w-8 h-8 text-red-500 fill-red-500" />
                  <span className="font-semibold">{stats.likes} J'aime{stats.likes > 1 ? 's' : ''}</span>
                </div>

                <div className="flex items-center gap-3 text-xl">
                  <MessageCircle className="w-8 h-8 text-blue-500" />
                  <span className="font-semibold">{stats.comments} Commentaire{stats.comments > 1 ? 's' : ''}</span>
                </div>
              </div>

              {/* Commentaires */}
              <div>
                <h3 className="text-2xl font-semibold mb-6 flex items-center gap-3">
                  <MessageCircle className="w-7 h-7" /> Commentaires ({comments.length})
                </h3>

                {/* Formulaire de commentaire */}
                <div className="mb-8">
                  <div className="flex gap-4">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Écrivez un commentaire..."
                      className="flex-1 p-4 border border-slate-200 rounded-2xl resize-none focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                    <button
                      onClick={handlePostComment}
                      disabled={postingComment || !commentText.trim()}
                      className="px-6 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-2xl font-semibold flex items-center gap-2 transition-colors"
                    >
                      {postingComment ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                      Publier
                    </button>
                  </div>
                </div>

                {comments.length === 0 ? (
                  <p className="text-slate-500 italic">Aucun commentaire pour le moment.</p>
                ) : (
                  <div className="space-y-6">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-slate-50 p-6 rounded-2xl">
                        <div className="flex justify-between items-start mb-3">
                          <p className="font-semibold text-slate-900">{comment.auteur}</p>
                          <span className="text-xs text-slate-500">
                            {new Date(comment.created_at).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{comment.contenu}</p>
                      </div>
                    ))}
                  </div>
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