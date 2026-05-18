import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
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
import CreateEntreprisePage from './pages/CreateEntreprisePage';
import PublicationDetail from './pages/PublicationDetail';
import RapportsEntreprise from './pages/RapportsEntreprise';

function App() {
  console.log('App Rendering...'); // Pour le debug
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        
        {/* Routes Entreprise Dashboard */}
        <Route path="/dashboard" element={<EntrepriseDashboard />} />
        <Route path="/dashboard/publication" element={<Publication />} />
        <Route path="/dashboard/publication/nouvelle" element={<FormPublication />} />
        <Route path="/dashboard/publication/edit/:id" element={<FormPublication />} />
        <Route path="/dashboard/candidatures" element={<Candidatures />} />
        <Route path="/dashboard/stagiaires" element={<Stagiaires />} />
        <Route path="/dashboard/analyse" element={<Analyse />} />
        <Route path="/dashboard/notifications" element={<Notifications />} />
        <Route path="/dashboard/messagerie" element={<Messagerie />} />
        <Route path="/dashboard/profil" element={<Profil />} />
        <Route path="/dashboard/service" element={<Service />} />
        <Route path="/dashboard/contact" element={<Contact />} />
        <Route path="/dashboard/entreprise/create" element={<CreateEntreprisePage />} />
        <Route path="/dashboard/publication/:id" element={<PublicationDetail />} />
        <Route path="/dashboard/rapports" element={<RapportsEntreprise />} />
         
        {/* Route 404 */}
        <Route path="*" element={<div className="flex-grow flex items-center justify-center text-2xl text-gray-600">Page non trouvée (404)</div>} />
      </Routes>
    </div>
  );
}

export default App;