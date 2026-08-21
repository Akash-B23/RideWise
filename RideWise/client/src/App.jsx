import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Landing } from './pages/Landing';
import { Home } from './pages/Home';
import { Compare } from './pages/Compare';
import { Recommendation } from './pages/Recommendation';
import { History } from './pages/History';
import { Evaluation } from './pages/Evaluation';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<Layout />}>
        <Route path="search" element={<Home />} />
        <Route path="compare" element={<Compare />} />
        <Route path="recommendation/:searchId" element={<Recommendation />} />
        <Route path="history" element={<History />} />
        <Route path="evaluation" element={<Evaluation />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
