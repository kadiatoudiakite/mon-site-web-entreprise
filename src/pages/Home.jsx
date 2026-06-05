import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

// === BACKGROUND : BÂTIMENT D'ENTREPRISE MODERNE ===
const heroBg = 'https://thumbs.dreamstime.com/b/modern-sleek-office-building-exterior-clean-lines-architectural-elegance-sleek-modern-office-building-exterior-365614055.jpg';
const studentImg = 'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop';
const universityImg = 'https://cdn.legit.ng/images/1120/c00496543664baae.jpeg?v=1';
const companyImg = 'https://images.pexels.com/photos/3184296/pexels-photo-3184296.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop';

function Home() {
  return (
    <>
      <Header />

      {/* Hero Section - Bâtiment d'Entreprise */}
      <section
        className="relative min-h-screen flex items-center justify-center bg-cover bg-center text-white overflow-hidden"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-black/65 to-indigo-950/60"></div>
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff20_1px,transparent_1px)] bg-[length:60px_60px]"></div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-2xl px-8 py-3 rounded-full mb-8 border border-white/30">
            <span className="text-emerald-400">●</span>
            <span className="uppercase text-sm font-bold tracking-widest">DISPONIBLE EN GUINÉE</span>
          </div>

          <h1 className="text-6xl md:text-7xl lg:text-[5.2rem] font-bold tracking-tighter leading-none mb-8">
            Ton stage idéal<br />
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
              commence ici
            </span>
          </h1>

          <p className="text-2xl text-gray-100 max-w-3xl mx-auto mb-14 leading-relaxed">
            Plateforme guinéenne qui connecte étudiants ambitieux, universités et entreprises 
            pour des expériences professionnelles de qualité.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="px-14 py-7 text-xl font-semibold bg-white text-indigo-700 rounded-3xl hover:scale-105 active:scale-95 transition-all shadow-xl">
              Découvrir les stages →
            </button>
            <button className="px-14 py-7 text-xl font-medium border-2 border-white/80 hover:bg-white/10 backdrop-blur-xl rounded-3xl transition-all">
              Espace Entreprises
            </button>
          </div>
        </div>
      </section>

      {/* Section Fonctionnalités - Design amélioré */}
      <section id="fonctionnalites" className="py-28 bg-gradient-to-br from-slate-50 to-indigo-50/30 relative overflow-hidden">
        {/* Éléments décoratifs de fond */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          {/* En-tête */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 bg-indigo-100 px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
              <span className="text-indigo-700 font-semibold text-sm uppercase tracking-wider">Fonctionnalités clés</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 tracking-tight">
              # FONCTIONNALITÉS
            </h2>
            <p className="text-2xl font-semibold text-indigo-700 mb-3">Tout ce dont vous avez besoin, au même endroit</p>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Une suite complète d'outils pensée pour simplifier la vie des entreprises, universités et étudiants.
            </p>
          </div>

          {/* Grille des fonctionnalités */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Carte 1 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-indigo-600 transition-colors">Publication d'offres</h3>
                <p className="text-gray-600 leading-relaxed">Créez et diffusez vos annonces de stage en quelques clics avec un éditeur intuitif.</p>
              </div>
            </div>

            {/* Carte 2 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-indigo-600 transition-colors">Gestion des candidatures</h3>
                <p className="text-gray-600 leading-relaxed">Centralisez, filtrez et suivez toutes les candidatures depuis un tableau de bord unique.</p>
              </div>
            </div>

            {/* Carte 3 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-indigo-600 transition-colors">Analyses & statistiques</h3>
                <p className="text-gray-600 leading-relaxed">Visualisez les performances, taux de placement et tendances du marché en temps réel.</p>
              </div>
            </div>

            {/* Carte 4 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-indigo-600 transition-colors">Messagerie intégrée</h3>
                <p className="text-gray-600 leading-relaxed">Échangez instantanément avec les étudiants et les universités sans quitter la plateforme.</p>
              </div>
            </div>

            {/* Carte 5 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-indigo-600 transition-colors">Notifications intelligentes</h3>
                <p className="text-gray-600 leading-relaxed">Restez informé à chaque étape : candidatures, validations, échéances importantes.</p>
              </div>
            </div>

            {/* Carte 6 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-indigo-600 transition-colors">Application mobile</h3>
                <p className="text-gray-600 leading-relaxed">Les étudiants accèdent à leurs offres et stages depuis l'application iOS et Android.</p>
              </div>
            </div>
          </div>

          {/* Bandeau supplémentaire */}
          <div className="mt-20 text-center">
            <button className="px-8 py-4 bg-indigo-600 text-white font-semibold rounded-full shadow-lg hover:bg-indigo-700 transition-all hover:scale-105 inline-flex items-center gap-2">
              Découvrir toutes les fonctionnalités
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Section À Propos - Nouvelle version (mission, vision, valeurs) */}
      <section id="apropos" className="py-24 bg-indigo-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-gray-900 mb-2"># À PROPOS</h2>
            <p className="text-2xl font-semibold text-indigo-700">La plateforme qui réinvente le stage</p>
          </div>

          <p className="text-gray-700 text-lg leading-relaxed text-center max-w-4xl mx-auto mb-16">
            StageTrack est née d'un constat simple : trouver, gérer et valider un stage reste un parcours complexe pour les étudiants comme pour les entreprises. 
            Nous avons conçu une plateforme unique qui centralise toutes les étapes — publication d'offres, candidatures, conventions, suivi et évaluation — 
            dans un environnement moderne, sécurisé et accessible partout.
          </p>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-lg transition">
              <h3 className="text-2xl font-bold text-indigo-700 mb-3">🎯 Notre mission</h3>
              <p className="text-gray-600 leading-relaxed">
                Faciliter l'accès aux stages de qualité en digitalisant tout le processus, de la publication à la signature de la convention.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-lg transition">
              <h3 className="text-2xl font-bold text-indigo-700 mb-3">👁️ Notre vision</h3>
              <p className="text-gray-600 leading-relaxed">
                Devenir la référence africaine de la gestion des stages, en rapprochant universités, entreprises et étudiants.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-lg transition">
              <h3 className="text-2xl font-bold text-indigo-700 mb-3">⭐ Nos valeurs</h3>
              <p className="text-gray-600 leading-relaxed">
                Transparence, fiabilité et innovation au service de la réussite professionnelle des étudiants.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-10 rounded-3xl shadow hover:shadow-xl transition-all">
              <div className="text-7xl font-bold text-indigo-600 mb-4">1500+</div>
              <p className="text-xl font-medium text-gray-800">Stages publiés</p>
            </div>
            <div className="bg-white p-10 rounded-3xl shadow hover:shadow-xl transition-all">
              <div className="text-7xl font-bold text-indigo-600 mb-4">85%</div>
              <p className="text-xl font-medium text-gray-800">Taux de satisfaction</p>
            </div>
            <div className="bg-white p-10 rounded-3xl shadow hover:shadow-xl transition-all">
              <div className="text-7xl font-bold text-indigo-600 mb-4">12</div>
              <p className="text-xl font-medium text-gray-800">Universités partenaires</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Contact - Redesignée */}
      <section id="contact" className="py-28 bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400 rounded-full filter blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <span className="inline-block px-4 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-semibold tracking-wide mb-6">
            Rejoignez l’aventure
          </span>
          <h2 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            Prêt à transformer ton parcours ?
          </h2>
          <p className="text-xl text-indigo-100 max-w-2xl mx-auto mb-12">
            Des milliers d’étudiants et d’entreprises utilisent déjà StageTrack en Guinée.  
            Crée ton compte gratuitement et fais le premier pas vers ton avenir professionnel.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <button className="px-10 py-4 text-lg font-semibold bg-white text-indigo-800 rounded-full hover:bg-gray-100 hover:scale-105 transition-all shadow-xl">
              Commencer gratuitement →
            </button>
            <button className="px-10 py-4 text-lg font-medium border-2 border-white/70 rounded-full hover:bg-white/10 backdrop-blur-sm transition-all">
              Contacter un conseiller
            </button>
          </div>
          <p className="text-sm text-indigo-200 mt-10">✔️ Aucune carte bancaire requise – Inscription en 2 minutes</p>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Home;