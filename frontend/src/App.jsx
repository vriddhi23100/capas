import { Route, Routes } from 'react-router-dom';
import { SimulationProvider } from './context/SimulationContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import Research from './pages/Research';

/**
 * Root layout — cinematic control room shell.
 */
export default function App() {
  return (
    <SimulationProvider>
      <div className="min-h-screen flex flex-col bg-bg text-text-primary">
        <Navbar />
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-6 py-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/research" element={<Research />} />
          </Routes>
        </main>
        <footer className="text-center text-[10px] text-muted py-4 border-t border-border">
          CAPAS — Context-Augmented Predictive AutoScaling · Academic Research Project
        </footer>
      </div>
    </SimulationProvider>
  );
}
