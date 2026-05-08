import { motion } from 'framer-motion';
import { Shield, Target, Lightbulb, Heart } from 'lucide-react';

export default function AboutPage() {
  const values = [
    { title: 'Integrity', desc: 'Honesty and ethical behavior in every interaction.', icon: Shield },
    { title: 'Excellence', desc: 'Pushing boundaries to achieve the highest academic standards.', icon: Target },
    { title: 'Innovation', desc: 'Leveraging AI and modern tools to enhance learning.', icon: Lightbulb },
    { title: 'Empathy', desc: "Understanding each student's unique journey and struggles.", icon: Heart },
  ];

  return (
    <div id="about-page-wrapper-b1c2d3e4" className="pt-20">
      <section className="bg-[#0A192F] py-32 text-center relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-7xl font-bold font-display text-[#FFFFFF] mb-6">
            ABOUT <span className="text-[#007FFF]">MASTER JII</span>
          </motion.h1>
        </div>
      </section>
      <section className="py-24 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
              <div key={i} className="bg-white p-10 rounded-2xl shadow-lg border border-[#e5e7eb] hover:border-[#007FFF] transition-all">
                <div className="text-[#007FFF] mb-6"><Icon size={40} /></div>
                <h4 className="text-xl font-bold text-[#0A192F] mb-4 font-display">{v.title}</h4>
                <p className="text-[#64748b]">{v.desc}</p>
              </div>
            )})}
          </div>
        </div>
      </section>
    </div>
  );
}
