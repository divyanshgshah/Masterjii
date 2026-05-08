import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="footer-section-k7l8m9n0" className="bg-[#0A192F] text-[#FFFFFF] pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div id="footer-brand-col-o1p2q3r4">
            <div data-role="logo" className="flex items-center gap-3 mb-6">
              <img
                src="https://api.sitejourney.ai/storage/v1/object/public/site-assets/314baa7d-9812-4eef-895b-3daf5096b3f8/pending-1777104569082/logo.jpeg"
                alt="Master JII Academy Logo"
                className="h-12 w-auto rounded-lg"
              />
              <span className="text-2xl font-bold font-display tracking-wider text-[#FFFFFF]">MASTER JII</span>
            </div>
            <p className="text-[#d1d5db] mb-6 leading-relaxed">
              Empowering students from Class 4th to 10th with a future-ready, AI-supported learning approach. Excel with
              Excellence at Master JII Academy.
            </p>
            <div className="flex gap-4" />
          </div>

          <div id="footer-links-col-s5t6u7v8">
            <h4 className="text-xl font-display font-bold mb-6 text-[#007FFF]">Quick Links</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-[#d1d5db] hover:text-[#FFFFFF] transition-colors">Home</Link></li>
              <li><Link to="/about" className="text-[#d1d5db] hover:text-[#FFFFFF] transition-colors">About Us</Link></li>
              <li><Link to="/classes" className="text-[#d1d5db] hover:text-[#FFFFFF] transition-colors">Classes (4th-10th)</Link></li>
              <li><Link to="/contact" className="text-[#d1d5db] hover:text-[#FFFFFF] transition-colors">Contact Support</Link></li>
            </ul>
          </div>

          <div id="footer-classes-col-w9x0y1z2">
            <h4 className="text-xl font-display font-bold mb-6 text-[#007FFF]">Our Highlights</h4>
            <ul className="space-y-4 text-[#d1d5db]">
              <li>Online & Offline Mode</li>
              <li>AI-Supported Learning</li>
              <li>Regular PTMs</li>
              <li>Personalized Attention</li>
              <li>Printed Worksheets</li>
            </ul>
          </div>

          <div id="footer-contact-col-a3b4c5d6">
            <h4 className="text-xl font-display font-bold mb-6 text-[#007FFF]">Get In Touch</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="text-[#007FFF] shrink-0 mt-1" size={20} />
                <span className="text-[#d1d5db]">Ghaziabad, Uttar Pradesh, India (Multiple Centers)</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="text-[#007FFF] shrink-0" size={20} />
                <span className="text-[#d1d5db]">+91 8076 640 106</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="text-[#007FFF] shrink-0" size={20} />
                <span className="text-[#d1d5db]">masterjiii301230@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[#9ca3af] text-sm">
            © {new Date().getFullYear()} Master JII Academy. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
