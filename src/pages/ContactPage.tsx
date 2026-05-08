import { motion } from 'framer-motion';
import { Phone, Mail, MapPin } from 'lucide-react';
import SiteJourneyForm from '../components/SiteJourneyForm';

export default function ContactPage() {
  return (
    <div id="contact-page-wrapper-i9j0k1l2" className="pt-20">
      <section className="bg-[#0A192F] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-7xl font-bold font-display text-[#FFFFFF] mb-6 text-center">
            CONTACT <span className="text-[#007FFF]">US</span>
          </motion.h1>
        </div>
      </section>
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="space-y-6">
            <div className="flex gap-4"><MapPin className="text-[#007FFF]" /><p>Ghaziabad, Uttar Pradesh</p></div>
            <div className="flex gap-4"><Phone className="text-[#007FFF]" /><p>+91 8076 640 106</p></div>
            <div className="flex gap-4"><Mail className="text-[#007FFF]" /><p>masterjiii301230@gmail.com</p></div>
          </div>
          <div className="bg-[#f8fafc] p-8 rounded-3xl border border-[#e5e7eb]">
            <h2 className="text-3xl font-bold font-display text-[#0A192F] mb-8">Enrollment Inquiry</h2>
            <SiteJourneyForm formType="contact" className="space-y-4" successMessage="We've received your inquiry and will call you shortly!">
              <input name="student_name" type="text" required className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb]" placeholder="Student Name" />
              <input name="phone" type="tel" required className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb]" placeholder="Phone Number" />
              <button type="submit" className="w-full bg-[#007FFF] text-[#FFFFFF] py-3 rounded-xl font-bold">Submit Application</button>
            </SiteJourneyForm>
          </div>
        </div>
      </section>
    </div>
  );
}
