import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Cpu, Users, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  { title: 'AI-Supported Learning', desc: 'Next-gen technology to identify learning gaps and personalize progress.', icon: <Cpu className="w-8 h-8 text-[#007FFF]" /> },
  { title: 'Strong Fundamentals', desc: 'Core conceptual clarity for subjects across Class 4th to 10th.', icon: <BookOpen className="w-8 h-8 text-[#007FFF]" /> },
  { title: 'Personalized Attention', desc: 'Small batch sizes ensure every student gets the mentor support they need.', icon: <Users className="w-8 h-8 text-[#007FFF]" /> },
  { title: 'Comprehensive Materials', desc: 'Printed notes, daily worksheets, and weekly quizzes for consistent growth.', icon: <Award className="w-8 h-8 text-[#007FFF]" /> },
];

export default function HomePage() {
  return (
    <div id="home-page-wrapper-x1y2z3a4" className="overflow-hidden">
      <section
        id="hero-section-h1h2h3h4"
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1635625203639-b793c70ba6c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4ODY5NjV8MHwxfHNlYXJjaHwxfHx3aWRlJTIwcGFub3JhbWljJTIwbW9kZXJuJTIwaGlnaC10ZWNoJTIwY2xhc3Nyb29tJTIwc3R1ZGVudHMlMjBsZWFybmluZ3xlbnwwfDB8fHwxNzc3MTA0NjI5fDA&ixlib=rb-4.1.0&q=80&w=1080')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-[#0A192F]/70 backdrop-blur-[2px]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-5xl md:text-8xl font-bold font-display text-[#FFFFFF] leading-tight mb-6">
            EXCEL WITH <span className="text-[#007FFF]">EXCELLENCE</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="text-xl md:text-2xl text-[#f3f4f6] max-w-3xl mx-auto mb-10 leading-relaxed font-sans">
            Master JII Academy provides premium coaching for students from Class 4th to 10th, blending traditional excellence with AI-powered innovation.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact" className="bg-[#007FFF] hover:bg-[#005bb5] text-[#FFFFFF] px-10 py-4 rounded-full text-lg font-bold transition-all transform hover:scale-105 flex items-center justify-center gap-2">
              Enroll Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/classes" className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-[#FFFFFF] px-10 py-4 rounded-full text-lg font-bold transition-all flex items-center justify-center">
              Explore Programs
            </Link>
          </motion.div>
        </div>
      </section>

      <section id="features-section-f1f2f3f4" className="py-24 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-[#007FFF] font-bold tracking-widest uppercase mb-4 font-sans">Why Choose Us</h2>
            <h3 className="text-4xl md:text-5xl font-bold font-display text-[#0A192F] mb-6">Premium Learning Environment</h3>
            <p className="text-[#4b5563] max-w-2xl mx-auto text-lg">We don't just teach subjects; we build character and analytical thinking through personalized mentorship.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }} className="p-8 bg-white border border-[#e5e7eb] rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all group">
                <div className="mb-6 p-4 bg-[#007FFF]/5 rounded-xl inline-block group-hover:bg-[#007FFF] group-hover:text-white transition-colors">{feature.icon}</div>
                <h4 className="text-xl font-bold text-[#0A192F] mb-4 font-display">{feature.title}</h4>
                <p className="text-[#4b5563] leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
