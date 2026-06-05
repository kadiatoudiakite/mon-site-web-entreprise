// src/components/Header.jsx
import { useState, useEffect } from 'react';
import { Menu, X, Sparkles, CheckCircle } from 'lucide-react';

const navItems = [
  { label: 'Fonctionnalités', href: '/#fonctionnalites' },
  { label: 'À propos', href: '/#apropos' },
  { label: 'Contact', href: '/#contact' },
];

const defaultDomains = [
  'Informatique / IT',
  'Banque & Finance',
  'Santé',
  'Éducation',
  'Marketing & Communication',
  'Agriculture & Agroalimentaire',
  'Énergie & Environnement',
  'Droit & Conseil',
  'Industrie',
  'Commerce & Distribution',
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    domain: '',
    description: '',
  });

  const [availableDomains] = useState(defaultDomains);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        domain: formData.domain.trim(),
        description: formData.description.trim(),
      };

      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch('http://localhost:5000/api/universites/partenariat/demande', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setPartnerModalOpen(false);
          setSubmitSuccess(false);
          setFormData({ name: '', email: '', domain: '', description: '' });
        }, 1800);
      } else {
        alert('Erreur : ' + (data.message || 'Une erreur est survenue'));
      }
    } catch (err) {
      console.error(err);
      alert('Impossible de contacter le serveur. Vérifiez votre connexion.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-100' : 'bg-white/70 backdrop-blur-md'}`}>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-16 sm:h-20 items-center justify-between">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2 group">
              <div className="flex items-center justify-center w-9 h-9 bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-600 rounded-2xl shadow-inner">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl sm:text-3xl font-bold tracking-tighter bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 bg-clip-text text-transparent">
                StageTrack
              </span>
            </a>

            {/* Navigation Desktop */}
            <nav className="hidden lg:flex items-center gap-x-10 text-sm font-medium">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="relative text-gray-700 hover:text-gray-900 py-2 after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-[2px] after:w-0 after:bg-gradient-to-r after:from-indigo-600 after:to-purple-600 hover:after:w-full after:transition-all">
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setPartnerModalOpen(true)}
                className="hidden md:flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-2xl bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-md hover:from-purple-700 hover:to-violet-700 transition-all active:scale-95"
              >
                Devenir Partenaire
              </button>

              <a href="/login" className="px-6 py-2.5 text-sm font-semibold rounded-2xl border border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all">
                Se connecter
              </a>

              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-3 text-gray-700">
                {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Modal Amélioré */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-xl p-4" onClick={() => setPartnerModalOpen(false)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Devenir Partenaire</h3>
                <p className="text-sm text-gray-600 mt-1">Rejoignez notre réseau d\'excellence</p>
              </div>
              <button onClick={() => setPartnerModalOpen(false)} className="text-gray-500 hover:text-gray-900">
                <X size={28} />
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h4 className="text-2xl font-semibold text-green-600">Demande envoyée !</h4>
                <p className="text-gray-600 mt-2">Nous vous contacterons dans les plus brefs délais.</p>
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'entreprise</label>
                    <input name="name" type="text" required value={formData.name} onChange={handleInputChange}
                      className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                      placeholder="Tech Solutions SARL" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email professionnel</label>
                    <input name="email" type="email" required value={formData.email} onChange={handleInputChange}
                      className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                      placeholder="contact@entreprise.com" />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Domaine d'activité</label>
                    <select name="domain" required value={formData.domain} onChange={handleInputChange}
                      className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white">
                      <option value="">Sélectionnez un domaine</option>
                      {availableDomains.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description &amp; Objectifs</label>
                  <textarea name="description" rows={5} required value={formData.description} onChange={handleInputChange}
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-3xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    placeholder="Décrivez votre entreprise, vos attentes et ce que vous proposez..."></textarea>
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setPartnerModalOpen(false)}
                    className="flex-1 py-4 text-gray-700 font-medium border border-gray-300 rounded-2xl hover:bg-gray-50 transition">
                    Annuler
                  </button>
                  <button type="submit" disabled={isSubmitting}
                    className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white font-semibold rounded-2xl hover:brightness-105 disabled:opacity-70 transition-all">
                    {isSubmitting ? 'Envoi en cours...' : 'Envoyer la demande'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}