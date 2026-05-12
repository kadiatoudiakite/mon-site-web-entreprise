import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Images de haute qualité (remplace-les par tes propres assets si tu veux)
const heroBg = 'https://images.unsplash.com/photo-1522202176988-66273c2b033f?auto=format&fit=crop&q=80'; // Jeunes professionnels africains en collaboration
const studentImg = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80';
const universityImg = 'https://images.unsplash.com/photo-1591115765373-5207767f0244?auto=format&fit=crop&q=80';
const companyImg = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80';

function Home() {
  return (
    <>
      <Header />

      {/* Hero Section – Plus premium */}
      <section
        className="relative min-h-screen flex items-center justify-center bg-cover bg-center text-white overflow-hidden"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        {/* Overlay amélioré */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-indigo-950/60 to-purple-950/50"></div>

        {/* Subtle pattern overlay optionnel */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff10_1px,transparent_1px)] bg-[length:40px_40px]"></div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-5 py-2 rounded-full mb-6 border border-white/20">
            <span className="text-emerald-400">●</span>
            <span className="text-sm font-medium tracking-widest">DISPONIBLE EN GUINÉE</span>
          </div>

          <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-none mb-8">
            Ton stage idéal<br />
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              commence ici
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto mb-12 leading-relaxed">
            StageTrack connecte étudiants ambitieux, universités guinéennes et entreprises innovantes 
            pour des expériences professionnelles enrichissantes et adaptées au marché local.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              type="button"
              className="group relative px-10 py-6 text-lg font-semibold bg-white text-indigo-700 rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-xl shadow-indigo-500/30"
            >
              <span className="relative z-10 flex items-center gap-3">
                Découvrir les stages
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </span>
            </button>

            <button
              type="button"
              className="px-10 py-6 text-lg font-medium border-2 border-white/70 hover:bg-white/10 backdrop-blur-md rounded-2xl transition-all"
            >
              Pour les entreprises
            </button>
          </div>

          <p className="mt-10 text-sm md:text-base text-gray-300 flex items-center justify-center gap-8">
            <span>1 500+ stages publiés</span>
            <span className="hidden md:inline">•</span>
            <span>12 universités partenaires</span>
            <span className="hidden md:inline">•</span>
            <span>85 % de satisfaction</span>
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center text-white/70">
          <span className="text-xs tracking-widest mb-2">SCROLL</span>
          <div className="w-px h-12 bg-gradient-to-b from-transparent via-white/50 to-transparent"></div>
        </div>
      </section>

      {/* Section "Pour qui ?" – Cartes modernisées */}
      <section id="fonctionnalites" className="py-24 bg-gradient-to-b from-zinc-50 to-white">

        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              StageTrack, pour tous
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Une plateforme pensée pour chaque acteur de l’écosystème des stages en Guinée
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Carte Étudiant */}
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 hover:border-emerald-200">
              <div className="h-2 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
              <div className="p-10">
                <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  👩‍🎓
                </div>
                <h3 className="text-3xl font-semibold mb-4 text-gray-900">Étudiants</h3>
                <p className="text-gray-600 mb-8 text-lg">
                  Trouve des stages sur mesure, postule rapidement et suis tes candidatures en temps réel.
                </p>
                <ul className="space-y-4 text-gray-700">
                  <li className="flex items-center gap-3"><span className="text-emerald-500">✓</span> Alertes intelligentes</li>
                  <li className="flex items-center gap-3"><span className="text-emerald-500">✓</span> CV professionnel intégré</li>
                  <li className="flex items-center gap-3"><span className="text-emerald-500">✓</span> Suivi avancé des candidatures</li>
                </ul>
              </div>
            </div>

            {/* Carte Université */}
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 hover:border-blue-200">
              <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
              <div className="p-10">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  🏛️
                </div>
                <h3 className="text-3xl font-semibold mb-4 text-gray-900">Universités</h3>
                <p className="text-gray-600 mb-8 text-lg">
                  Centralise la gestion des stages, renforce tes partenariats et suis les conventions facilement.
                </p>
                <ul className="space-y-4 text-gray-700">
                  <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Tableau de bord dédié</li>
                  <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Rapports et statistiques</li>
                  <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Validation automatisée</li>
                </ul>
              </div>
            </div>

            {/* Carte Entreprise */}
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 hover:border-purple-200">
              <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-600"></div>
              <div className="p-10">
                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  💼
                </div>
                <h3 className="text-3xl font-semibold mb-4 text-gray-900">Entreprises</h3>
                <p className="text-gray-600 mb-8 text-lg">
                  Publie tes offres, reçois des candidats qualifiés et gère tout le processus de recrutement.
                </p>
                <ul className="space-y-4 text-gray-700">
                  <li className="flex items-center gap-3"><span className="text-purple-500">✓</span> Publication illimitée</li>
                  <li className="flex items-center gap-3"><span className="text-purple-500">✓</span> Matching IA adapté</li>
                  <li className="flex items-center gap-3"><span className="text-purple-500">✓</span> Entretiens intégrés</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Pourquoi StageTrack ? */}
      <section id="apropos" className="py-20 bg-indigo-50">

        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Pourquoi choisir StageTrack ?
          </h2>
          <p className="text-gray-600 mb-12 max-w-xl mx-auto">
            Une solution locale pensée pour le marché guinéen et africain
          </p>

          <div className="grid md:grid-cols-3 gap-10">
            <div className="bg-white rounded-3xl p-10 shadow-sm">
              <div className="text-6xl font-bold text-indigo-600 mb-3">1500+</div>
              <p className="font-medium text-gray-800">Stages publiés</p>
            </div>
            <div className="bg-white rounded-3xl p-10 shadow-sm">
              <div className="text-6xl font-bold text-indigo-600 mb-3">85%</div>
              <p className="font-medium text-gray-800">Taux de satisfaction</p>
            </div>
            <div className="bg-white rounded-3xl p-10 shadow-sm">
              <div className="text-6xl font-bold text-indigo-600 mb-3">12</div>
              <p className="font-medium text-gray-800">Universités partenaires</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section id="contact" className="py-24 bg-gradient-to-br from-indigo-700 via-purple-700 to-violet-700 text-white">

        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold mb-6 leading-tight">
            Prêt à transformer ton parcours ou à recruter les meilleurs talents ?
          </h2>
          <p className="text-xl opacity-90 mb-10">
            Rejoins des milliers d’étudiants et d’entreprises qui font confiance à StageTrack en Guinée.
          </p>

          <button className="px-14 py-7 text-xl font-semibold bg-white text-indigo-700 rounded-2xl hover:bg-gray-100 transition-all active:scale-95 shadow-2xl">
            Commencer gratuitement →
          </button>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Home;