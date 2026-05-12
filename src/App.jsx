

// src/App.jsx (ou src/App.js)
import { Routes, Route } from 'react-router-dom';
import CreateEntreprisePage from './pages/CreateEntreprisePage'; // ← attention au chemin !
// Import des pages
import Home from './pages/Home';
import Login from './pages/Login';   // ← Ajout de l'import pour Login
import EntrepriseDashboard from './pages/EntrepriseDashboard';
import Publication from './pages/Publication';
import FormPublication from './pages/FormPublication';
import Candidatures from './pages/Candidatures';
import Stagiaires from './pages/Stagiaires';
import Analyse from './pages/Analyse';
import Notifications from './pages/Notifications';
import Messagerie from './pages/messagerie';
import Profil from './pages/Profil';
import Service from './pages/Service';
import Contact from './pages/Contact';
import PublicationDetail from './pages/PublicationDetail';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Routes>
        <Route path="/"          element={<Home />} />
        <Route path="/login"     element={<Login />} />   {/* ← Route de connexion */}
        
        {/* Routes Entreprise */}
        <Route path="/dashboard"              element={<EntrepriseDashboard />} />
        <Route path="/dashboard/publication"  element={<Publication />} />
        <Route path="/dashboard/publication/nouvelle" element={<FormPublication />} />
        <Route path="/dashboard/publication/edit/:id" element={<FormPublication />} />
        <Route path="/dashboard/candidatures" element={<Candidatures />} />
        <Route path="/dashboard/stagiaires"   element={<Stagiaires />} />
        <Route path="/dashboard/analyse"      element={<Analyse />} />
        <Route path="/dashboard/notifications" element={<Notifications />} />
        <Route path="/dashboard/messagerie"   element={<Messagerie />} />
        <Route path="/dashboard/profil"       element={<Profil />} />
        <Route path="/dashboard/service"      element={<Service />} />
        <Route path="/dashboard/contact"      element={<Contact />} />
        <Route path="/dashboard/entreprise/create" element={<CreateEntreprisePage />} />
        <Route path="/dashboard/publication/:id" element={<PublicationDetail />} />
         
        {/* Route 404 optionnelle (à la fin) */}
        <Route path="*" element={<div className="flex-grow flex items-center justify-center text-2xl text-gray-600">Page non trouvée (404)</div>} />
      </Routes>
    </div>
  );
}

export default App;