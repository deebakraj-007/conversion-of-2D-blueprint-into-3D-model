import { motion } from 'framer-motion';
import { Upload, Scan, Box, Eye, Zap, Shield, Cpu, Layers } from 'lucide-react';

const features = [
  {
    icon: Upload,
    title: 'Easy Upload',
    description: 'Drag and drop your 2D blueprints in JPG, PNG, or PDF format. Instant preview and validation.',
    color: 'cyan',
  },
  {
    icon: Scan,
    title: 'AI Analysis',
    description: 'Advanced image processing detects walls, rooms, doors, and windows with high accuracy.',
    color: 'blue',
  },
  {
    icon: Box,
    title: '3D Generation',
    description: 'Automatically generates interactive 3D models from analyzed blueprint data.',
    color: 'purple',
  },
  {
    icon: Eye,
    title: 'Interactive Viewer',
    description: 'Explore your 3D model with rotate, zoom, and pan controls in real-time.',
    color: 'green',
  },
  {
    icon: Zap,
    title: 'Fast Processing',
    description: 'Get results in under 30 seconds with our optimized conversion pipeline.',
    color: 'amber',
  },
  {
    icon: Shield,
    title: 'Secure Storage',
    description: 'Your blueprints are securely stored and can be accessed anytime from your dashboard.',
    color: 'rose',
  },
  {
    icon: Cpu,
    title: 'Smart Detection',
    description: 'Machine learning algorithms identify structural components with precision.',
    color: 'indigo',
  },
  {
    icon: Layers,
    title: 'Multi-Floor Support',
    description: 'Handle complex multi-story building plans with automatic floor detection.',
    color: 'teal',
  },
];

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'hover:border-cyan-500/30' },
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'hover:border-blue-500/30' },
  purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'hover:border-purple-500/30' },
  green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'hover:border-green-500/30' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'hover:border-amber-500/30' },
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'hover:border-rose-500/30' },
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'hover:border-indigo-500/30' },
  teal: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'hover:border-teal-500/30' },
};

export default function Features() {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Powerful <span className="text-cyan-400">Features</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Our platform provides a complete workflow for converting 2D architectural blueprints into interactive 3D models.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => {
            const colors = colorMap[feature.color];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -5 }}
                className={`bg-slate-800/50 rounded-2xl p-6 border border-slate-700 ${colors.border} transition-all duration-300 cursor-default`}
              >
                <div className={`inline-flex p-3 rounded-xl ${colors.bg} mb-4`}>
                  <feature.icon className={`w-6 h-6 ${colors.text}`} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
