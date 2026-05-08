import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

export default function ClassesPage() {
  const classOfferings = [
    { range: 'Class 4th - 5th', focus: 'Foundation Building', subjects: ['Mathematics', 'EVS/Science', 'English Grammar', 'Logical Reasoning'] },
    { range: 'Class 6th - 8th', focus: 'Conceptual Strengthening', subjects: ['Science', 'Advanced Maths', 'Social Studies', 'Computer Science'] },
    { range: 'Class 9th - 10th', focus: 'Board Exam Preparation', subjects: ['Science', 'Mathematics', 'Social Science', 'English'] },
  ];

  return (
    <div id="classes-page-wrapper-e1f2g3h4" className="pt-20">
      <section className="bg-[#0A192F] py-24 text-center">
        <h1 className="text-5xl md:text-7xl font-bold font-display text-[#FFFFFF]">OUR <span className="text-[#007FFF]">PROGRAMS</span></h1>
      </section>
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {classOfferings.map((offering, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-8 rounded-2xl border border-[#e5e7eb]">
              <span className="bg-[#007FFF]/10 text-[#007FFF] px-4 py-1 rounded-full text-sm font-bold uppercase tracking-widest">{offering.focus}</span>
              <h2 className="text-3xl font-bold font-display text-[#0A192F] mt-4 mb-6">{offering.range}</h2>
              <div className="grid grid-cols-2 gap-4">
                {offering.subjects.map((sub, i) => (
                  <div key={i} className="flex items-center gap-2 text-[#0A192F] font-semibold">
                    <CheckCircle2 className="text-[#007FFF]" size={20} />
                    {sub}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
