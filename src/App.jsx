import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Hero from './views/Hero';
import Dashboard from './views/Dashboard';
import CoinStore from './views/CoinStore';
import Matchmaking from './views/Matchmaking';
import TeamManagement from './views/TeamManagement';
import ResultsEngine from './views/ResultsEngine';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navigation />
        <main className="section-container">
          <Routes>
            <Route path="/" element={<Hero />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/store" element={<CoinStore />} />
            <Route path="/matchmaking" element={<Matchmaking />} />
            <Route path="/team" element={<TeamManagement />} />
            <Route path="/results" element={<ResultsEngine />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
