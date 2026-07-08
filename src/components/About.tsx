import { motion } from 'framer-motion';
import { Target, Cpu, GitBranch, ArrowRight, Code2, Database, Globe, Box } from 'lucide-react';

const workflowSteps = [
  {
    step: 1,
    title: 'Upload 2D Blueprint',
    description: 'Upload your architectural floor plan in JPG, PNG, or PDF format.',
    icon: Globe,
  },
  {
    step: 2,
    title: 'Analyze Blueprint',
    description: 'Our AI engine scans and processes the blueprint image.',
    icon: Cpu,
  },
  {
    step: 3,
    title: 'Extract Components',
    description: 'Structural elements like walls, rooms, doors, and windows are identified.',
    icon: GitBranch,
  },
  {
    step: 4,
    title: 'Generate 3D Model',
    description: 'A complete 3D model is generated from the extracted data.',
    icon: Box,
  },
  {
    step: 5,
    title: 'Interactive 3D View',
    description: 'Explore your model with rotate, zoom, and pan controls.',
    icon: Target,
  },
];

const techStack = [
  { name: 'React', description: 'Frontend UI framework', icon: Code2 },
  { name: 'Three.js', description: '3D rendering engine', icon: Box },
  { name: 'Supabase', description: 'Database & storage', icon: Database },
  { name: 'Tailwind CSS', description: 'Styling framework', icon: Globe },
];

export default function About() {
  return (
    <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            About <span className="text-cyan-400">The Project</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-3xl mx-auto">
            This project converts 2D architectural blueprints into interactive 3D models using advanced
            image processing and 3D rendering technologies.
          </p>
        </motion.div>

        {/* Objectives */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-cyan-500/10">
              <Target className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold text-white">Project Objectives</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              'Automate the conversion of 2D floor plans into 3D building models',
              'Provide an intuitive web interface for uploading and managing blueprints',
              'Implement AI-powered analysis to detect structural components accurately',
              'Generate interactive 3D visualizations with real-time controls',
              'Support multiple file formats including JPG, PNG, and PDF',
              'Enable architects and designers to quickly visualize their designs in 3D',
            ].map((obj, i) => (
              <div key={i} className="flex items-start gap-3">
                <ArrowRight className="w-4 h-4 text-cyan-400 mt-1 shrink-0" />
                <span className="text-slate-300 text-sm">{obj}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Technology Stack */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h3 className="text-xl font-bold text-white mb-6 text-center">Technology Stack</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {techStack.map((tech, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-slate-800/50 rounded-xl p-5 border border-slate-700 text-center hover:border-cyan-500/30 transition-colors"
              >
                <tech.icon className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
                <h4 className="text-white font-semibold mb-1">{tech.name}</h4>
                <p className="text-slate-400 text-xs">{tech.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Workflow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h3 className="text-xl font-bold text-white mb-8 text-center">Project Workflow</h3>
          <div className="relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 -translate-y-1/2" />

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {workflowSteps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative text-center"
                >
                  <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 hover:border-cyan-500/30 transition-colors relative z-10">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center mx-auto mb-3 text-white font-bold text-sm">
                      {step.step}
                    </div>
                    <step.icon className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                    <h4 className="text-white font-semibold text-sm mb-1">{step.title}</h4>
                    <p className="text-slate-400 text-xs">{step.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
