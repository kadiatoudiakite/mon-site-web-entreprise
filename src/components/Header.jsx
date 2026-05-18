// src/components/Header.jsx
import { useState, useEffect } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';

const navItems = [
  { label: 'Fonctionnalités', href: '/#fonctionnalites' },
  { label: 'À propos', href: '/#apropos' },
  { label: 'Contact', href: '/#contact' },
];


export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);

  // États du formulaire partenaire
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    domain: '',
    description: '',
    universiteId: '',
  });

  const [universities, setUniversities] = useState([
    { id: 1, nom: 'Université de Conakry (UC)' },
    { id: 100, nom: 'UNC - Université Gamal Abdel Nasser de Conakry' }
  ]);
  const [availableDomains, setAvailableDomains] = useState([
    'Informatique / IT', 'Banque & Finance', 'Santé', 'Éducation', 'Marketing'
  ]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Fetch universities
    fetch('http://localhost:5000/api/universites/partenariat/all')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          setUniversities(data.data);
        }
      })
      .catch(err => console.error('Erreur fetch univ:', err));

    // Fetch domains
    fetch('http://localhost:5000/api/universites/partenariat/domaines')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          const uniqueDomains = [...new Set(data.data.map(d => d.nom))].sort();
          setAvailableDomains(uniqueDomains);
        }
      })
      .catch(err => console.error('Erreur fetch domains:', err));

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);



  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    if (!formData.universiteId) {
      alert('Veuillez choisir une université.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...formData,
        universiteId: Number(formData.universiteId),
        name: formData.name.trim(),
        email: formData.email.trim(),
        domain: formData.domain.trim(),
        description: formData.description.trim(),
      };

      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch('http://localhost:5000/api/universites/partenariat/demande', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ Votre demande a été envoyée avec succès ! Nous vous contacterons très bientôt.');
        setFormData({ name: '', email: '', domain: '', description: '', universiteId: '' });
        setPartnerModalOpen(false);
      } else {
        alert('Erreur: ' + data.message);
      }
    } catch (err) {
      console.error('Erreur submit:', err);
      alert('Une erreur est survenue lors de l\'envoi.');
    }
  };


  return (
    <>
      <header
        className={`
          fixed inset-x-0 top-0 z-50 transition-all duration-500
          ${isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-100'
            : 'bg-white/70 backdrop-blur-md border-b border-transparent'}
        `}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-16 sm:h-20 items-center justify-between">
            {/* Logo */}
            <a
              href="/"
              className="flex items-center gap-2 group"
            >
              <div className="flex items-center justify-center w-9 h-9 bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-600 rounded-2xl shadow-inner">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl sm:text-3xl font-bold tracking-tighter bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
                StageTrack
              </span>
            </a>

            {/* Navigation desktop */}
            <nav className="hidden lg:flex items-center gap-x-10 text-sm font-medium">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="relative text-gray-700 hover:text-gray-900 transition-colors duration-200 py-2
                    after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-[2px]
                    after:w-0 after:bg-gradient-to-r after:from-indigo-600 after:to-purple-600
                    hover:after:w-full after:transition-all after:duration-300"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setPartnerModalOpen(true)}
                className="hidden md:flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-2xl
                  bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-md
                  hover:from-purple-700 hover:to-violet-700 transition-all active:scale-[0.97] duration-200"
              >
                Devenir Partenaire
              </button>

              <a
                href="/login"
                className="px-6 py-2.5 text-sm font-semibold rounded-2xl border border-gray-300
                  hover:border-gray-400 hover:bg-gray-50 transition-all active:scale-[0.97]"
              >
                Se connecter
              </a>

              {/* Burger Menu */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-3 -mr-2 text-gray-700 hover:text-gray-900 transition"
                aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              >
                {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Menu mobile amélioré */}
        <div
          className={`
            lg:hidden fixed inset-x-0 top-16 bg-white border-b border-gray-100 shadow-xl
            transition-all duration-500 overflow-hidden z-40
            ${mobileMenuOpen ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'}
          `}
        >
          <div className="px-6 py-8 space-y-6">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className="block text-lg font-medium text-gray-800 hover:text-purple-600 transition py-1"
              >
                {item.label}
              </a>
            ))}

            <div className="pt-6 border-t border-gray-100 flex flex-col gap-4">
              <button
                onClick={() => {
                  setPartnerModalOpen(true);
                  closeMobileMenu();
                }}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white font-semibold rounded-2xl active:scale-[0.98]"
              >
                Devenir Partenaire
              </button>

              <a
                href="/login"
                onClick={closeMobileMenu}
                className="w-full py-4 border-2 border-gray-800 text-gray-800 font-semibold rounded-2xl text-center hover:bg-gray-50"
              >
                Se connecter
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Modal Devenir Partenaire - Design amélioré */}
      {partnerModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xl p-4"
          onClick={() => setPartnerModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header du modal */}
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-violet-50">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Devenir Partenaire</h3>
                <p className="text-sm text-gray-600 mt-1">Rejoignez l'écosystème StageTrack et collaborez avec nos institutions.</p>
              </div>
              <button
                onClick={() => setPartnerModalOpen(false)}
                className="text-gray-500 hover:text-gray-900 transition p-2"
              >
                <X size={26} />
              </button>
            </div>

            {/* Formulaire */}
            <form onSubmit={handlePartnerSubmit} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom complet de l'entreprise
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                    placeholder="ex: Tech Solutions SARL"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email professionnel
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                    placeholder="contact@entreprise.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Choisir une université
                  </label>
                  <select
                    name="universiteId"
                    required
                    value={formData.universiteId}
                    onChange={handleInputChange}
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white"
                  >
                    <option value="">Sélectionnez une institution...</option>
                    {universities.map(u => (
                      <option key={u.id} value={u.id}>{u.nom}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Domaine d'activité
                  </label>
                  <select
                    name="domain"
                    required
                    value={formData.domain}
                    onChange={handleInputChange}
                    className="w-full px-5 py-3.5 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white"
                  >
                    <option value="">Sélectionnez un domaine...</option>
                    {availableDomains.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                    <option value="Autre">Autre</option>
                  </select>

                </div>
              </div>

              <div className="col-span-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pourquoi souhaitez-vous devenir partenaire ?
                </label>
                <textarea
                  name="description"
                  rows={4}
                  required
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3.5 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition resize-none"
                  placeholder="Décrivez brièvement vos attentes et ce que vous proposez..."
                />
              </div>

              {/* Boutons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="flex-1 py-4 text-gray-700 font-medium border border-gray-300 rounded-2xl hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white font-semibold rounded-2xl hover:brightness-105 active:scale-[0.985] transition-all shadow-lg"
                >
                  Envoyer ma demande
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </>
  );
}