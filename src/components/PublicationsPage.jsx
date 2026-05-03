import { useState, useEffect } from 'react';
import { Plus, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import PublicationForm from './PublicationForm';
import PublicationList from './PublicationList';

export default function PublicationsPage() {
  const [publications, setPublications] = useState([]);
  const [domaines, setDomaines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'form'
  const [editingPublication, setEditingPublication] = useState(null);
  const [notification, setNotification] = useState(null);

  // Charger les données initiales
  useEffect(() => {
    loadPublications();
    loadDomaines();
  }, []);

  const loadPublications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/publications', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setPublications(data.data);
      } else {
        showNotification('Erreur lors du chargement des publications', 'error');
      }
    } catch (error) {
      console.error('Erreur chargement publications:', error);
      showNotification('Erreur de connexion', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadDomaines = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/publications/domaines', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setDomaines(data.data);
      }
    } catch (error) {
      console.error('Erreur chargement domaines:', error);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleCreatePublication = () => {
    setEditingPublication(null);
    setActiveTab('form');
  };

  const handleEditPublication = (publication) => {
    setEditingPublication(publication);
    setActiveTab('form');
  };

  const handleViewPublication = (publication) => {
    // Pour l'instant, on peut afficher les détails dans une modal ou rediriger
    console.log('Voir publication:', publication);
  };

  const handleDeletePublication = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette publication ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/publications/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setPublications(prev => prev.filter(pub => pub.id !== id));
        showNotification('Publication supprimée avec succès');
      } else {
        showNotification('Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      console.error('Erreur suppression:', error);
      showNotification('Erreur de connexion', 'error');
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      const url = editingPublication
        ? `http://localhost:5000/api/publications/${editingPublication.id}`
        : 'http://localhost:5000/api/publications';

      const method = editingPublication ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        if (editingPublication) {
          setPublications(prev => prev.map(pub =>
            pub.id === editingPublication.id
              ? { ...pub, ...data.offre }
              : pub
          ));
          showNotification('Publication modifiée avec succès');
        } else {
          setPublications(prev => [data.offre, ...prev]);
          showNotification('Publication créée avec succès');
        }
        setActiveTab('list');
        setEditingPublication(null);
      } else {
        if (data.errors) {
          showNotification(data.errors.join(', '), 'error');
        } else {
          showNotification(data.message || 'Erreur lors de la sauvegarde', 'error');
        }
      }
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      showNotification('Erreur de connexion', 'error');
    }
  };

  const handleFormCancel = () => {
    setActiveTab('list');
    setEditingPublication(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Gestion des Publications
              </h1>
              <p className="text-gray-600">
                Créez et gérez vos offres de stage
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => loadPublications()}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
                Actualiser
              </button>

              <button
                onClick={handleCreatePublication}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                Nouvelle Publication
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1 mt-6">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                activeTab === 'list'
                  ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-200'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📋 Mes Publications ({publications.length})
            </button>
            <button
              onClick={() => setActiveTab('form')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                activeTab === 'form'
                  ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-200'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {editingPublication ? '✏️ Modifier' : '➕ Créer'}
            </button>
          </div>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border transition-all duration-300 ${
          notification.type === 'error'
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-green-50 border-green-200 text-green-800'
        }`}>
          <div className="flex items-center gap-3">
            {notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <CheckCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'list' ? (
          <PublicationList
            publications={publications}
            onEdit={handleEditPublication}
            onDelete={handleDeletePublication}
            onView={handleViewPublication}
            loading={loading}
          />
        ) : (
          <PublicationForm
            domaines={domaines}
            publication={editingPublication}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        )}
      </div>
    </div>
  );
}