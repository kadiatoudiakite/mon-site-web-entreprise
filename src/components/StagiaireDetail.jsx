import React from 'react';
import { Mail, Phone, User, X, Calendar } from 'lucide-react';

export default function StagiaireDetail({ stagiaire, loading, onClose }) {
  const s = stagiaire || {};
  const fullName = `${s.prenom || ''} ${s.nom || ''}`.trim() || (s.nom || s.email || 'Stagiaire');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-8">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-3xl w-full mx-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 font-black text-xl">
              {(s.nom || s.prenom || 'S').charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">{fullName}</h2>
              <p className="text-sm text-gray-500">{s.poste || 'Poste non renseigné'}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="p-2 text-gray-500 hover:text-gray-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center">
            <p className="text-gray-500">Chargement du profil...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Contact</p>
                <div className="flex items-center gap-3">
                  <a href={`mailto:${s.email}`} className="text-sm font-bold text-gray-700 flex items-center gap-2"><Mail className="w-4 h-4 text-blue-500" />{s.email || '—'}</a>
                </div>
                <div className="mt-2">
                  <a href={`tel:${s.telephone}`} className="text-sm font-bold text-gray-700 flex items-center gap-2"><Phone className="w-4 h-4 text-green-500" />{s.telephone || '—'}</a>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Formation / Université</p>
                <p className="text-sm font-bold text-gray-700">{s.formation || s.universite || 'Non renseigné'}</p>
              </div>

              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Compétences</p>
                <p className="text-sm font-bold text-gray-700">{Array.isArray(s.competences) ? s.competences.join(', ') : (s.competences || '—')}</p>
              </div>

              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">CV / Documents</p>
                {s.cv ? (
                  <a className="text-sm font-bold text-blue-600" href={s.cv} target="_blank" rel="noreferrer">Voir le CV</a>
                ) : (
                  <p className="text-sm font-bold text-gray-700">Aucun document</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Tuteur & Période</p>
                <p className="text-sm font-bold text-gray-700">{s.tuteur || '—'}</p>
                <p className="text-sm text-gray-500 flex items-center gap-2 mt-2"><Calendar className="w-4 h-4 text-gray-400" />{s.dateDebut ? `${new Date(s.dateDebut).toLocaleDateString('fr-FR')} — ${s.dateFin ? new Date(s.dateFin).toLocaleDateString('fr-FR') : '...'}` : '—'}</p>
              </div>

              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Statut</p>
                <p className="text-sm font-bold text-gray-700">{s.statut || '—'}</p>
              </div>

              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Motivation / Notes</p>
                {s.motivation && (s.motivation.endsWith('.pdf') || s.motivation.startsWith('http') || s.motivation.includes('/uploads/')) ? (
                  <div className="space-y-2">
                    <a className="text-sm font-bold text-blue-600 hover:underline block" href={s.motivation} target="_blank" rel="noreferrer">Voir la lettre de motivation</a>
                    {s.notes && s.notes !== 'Aucune note' && (
                      <div className="mt-2 pt-2 border-t border-gray-100">
                        <p className="text-[9px] font-black text-gray-400 uppercase mb-0.5">Notes de l'entreprise</p>
                        <p className="text-sm font-bold text-gray-700 whitespace-pre-wrap">{s.notes}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm font-bold text-gray-700 whitespace-pre-wrap">{s.motivation || s.notes || 'Aucune note'}</p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Évaluation</p>
                <p className="text-sm font-bold text-yellow-500">{s.evaluation || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
