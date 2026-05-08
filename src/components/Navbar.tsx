import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Classes', path: '/classes' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav
      id="navbar-container-a1b2c3d4"
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-[#0A192F] py-3 shadow-2xl' : 'bg-transparent py-6'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" data-role="logo" id="nav-logo-link-e5f6g7h8" className="flex items-center gap-3">
            <img
              src="https://api.sitejourney.ai/storage/v1/object/public/site-assets/314baa7d-9812-4eef-895b-3daf5096b3f8/pending-1777104569082/logo.jpeg"
              alt="Master JII Academy Logo"
              className="h-12 w-auto rounded-lg"
              id="nav-logo-img-i9j0k1l2"
            />
            <span
              className="text-2xl font-bold font-display tracking-wider text-[#FFFFFF] drop-shadow-sm"
              id="nav-logo-text-m3n4o5p6"
            >
              MASTER JII
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                id={`nav-link-${link.name.toLowerCase()}-q7r8s9t0`}
                className={`text-base uppercase tracking-widest transition-all duration-300 hover:text-[#60A5FA] hover:scale-110 ${
                  location.pathname === link.path ? 'text-[#007FFF] font-extrabold' : 'text-[#FFFFFF] font-medium'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <a
              href="tel:+918076640106"
              id="nav-cta-btn-u1v2w3x4"
              className="bg-[#007FFF] hover:bg-[#005bb5] text-[#FFFFFF] px-6 py-2 rounded-full text-sm font-bold transition-all transform hover:scale-105 flex items-center gap-2 drop-shadow-sm"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
          </div>

          <button
            id="nav-mobile-toggle-y5z6a7b8"
            className="lg:hidden text-[#FFFFFF] drop-shadow-sm"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={32} /> : <Menu size={32} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-menu-overlay-c9d0e1f2"
          className="fixed inset-0 bg-[#0A192F] z-40 lg:hidden flex flex-col items-center justify-center gap-8"
        >
          <button className="absolute top-6 right-6 text-[#FFFFFF] drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>
            <X size={32} />
          </button>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMenuOpen(false)}
              id={`mobile-nav-link-${link.name.toLowerCase()}-g3h4i5j6`}
              className={`text-3xl font-display uppercase tracking-widest transition-all duration-200 ${
                location.pathname === link.path ? 'text-[#007FFF] font-bold scale-110' : 'text-[#FFFFFF] font-normal'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <a
            href="tel:+918076640106"
            className="bg-[#007FFF] text-[#FFFFFF] px-8 py-3 rounded-full text-lg font-bold drop-shadow-sm"
            onClick={() => setIsMenuOpen(false)}
          >
            Contact Us
          </a>
        </div>
      )}
    </nav>
  );
}
