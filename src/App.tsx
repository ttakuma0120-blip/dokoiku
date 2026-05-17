import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import FacilityDetail from './pages/FacilityDetail';
import Diary from './pages/Diary';
import MapPage from './pages/MapPage';
import LandingPage from './pages/LandingPage';
import PWAInstallBanner from './components/PWAInstallBanner';
import BottomNav from './components/BottomNav';
import OnboardingFlow from './components/OnboardingFlow';

function AppRoutes() {
  const { pathname } = useLocation();
  const showBottomNav = ['/', '/map', '/diary'].includes(pathname);

  return (
    <>
      <Routes>
        <Route path="/lp" element={<LandingPage />} />
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/facility/:id" element={<FacilityDetail />} />
        <Route path="/diary" element={<Diary />} />
      </Routes>
      <PWAInstallBanner />
      {showBottomNav && <BottomNav />}
    </>
  );
}

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState(
    () => localStorage.getItem('onboardingDone') === '1'
  );

  return (
    <BrowserRouter>
      {!onboardingDone && <OnboardingFlow onDone={() => setOnboardingDone(true)} />}
      <AppRoutes />
    </BrowserRouter>
  );
}
