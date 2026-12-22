import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navigation from './components/Navigation';
import BackgroundFX from './components/BackgroundFX';
import ToastContainer from './components/ToastContainer';
import AuthRequiredModal from './components/AuthRequiredModal';
import ConfirmModal from './components/ConfirmModal';
import Footer from './components/Footer';
import Hero from './views/Hero';
import Dashboard from './views/Dashboard';
import CoinStore from './views/CoinStore';
import Matchmaking from './views/Matchmaking';
import Community from './views/Community';
import TeamManagement from './views/TeamManagement';
import ResultsEngine from './views/ResultsEngine';
import AuthPage from './views/AuthPage';
import AdminPortal from './views/AdminPortal';
import GameRooms from './views/GameRooms';

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Hero />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/store" element={<CoinStore />} />
          <Route path="/matchmaking" element={<Matchmaking />} />
          <Route path="/community" element={<Community />} />
          <Route path="/team" element={<TeamManagement />} />
          <Route path="/results" element={<ResultsEngine />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/rooms" element={<GameRooms />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <BackgroundFX />
        <Navigation />
        <main className="section-container">
          <AnimatedRoutes />
        </main>
        <Footer />
        <ToastContainer />
        <AuthRequiredModal />
        <ConfirmModal />
      </div>
    </Router>
  );
}

export default App;
