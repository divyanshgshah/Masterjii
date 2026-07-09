import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ClassesPage from './pages/ClassesPage';
import ContactPage from './pages/ContactPage';
import LmsApp from './lms/LmsApp';

function SiteShell() {
  const location = useLocation();
  const isLms = location.pathname.startsWith('/lms');

  if (isLms) {
    return (
      <Routes>
        <Route path="/lms/*" element={<LmsApp />} />
      </Routes>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen overflow-x-hidden flex flex-col">
        <ScrollToTop />
        <SiteShell />
      </div>
    </HashRouter>
  );
}
