import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Upload, Scan, Eye, Zap, Shield, Layers,
  ArrowRight, LogIn, User, CheckCircle
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  const features = [
    { icon: Upload, title: 'Easy Upload', desc: 'Drag and drop blueprints in JPG, PNG, or PDF format with instant preview.', color: 'cyan' },
    { icon: Scan, title: 'AI Analysis', desc: 'Advanced detection of walls, rooms, doors, and windows with high accuracy.', color: 'blue' },
    { icon: Box, title: '3D Generation', desc: 'Automatically generates interactive 3D models from analyzed blueprint data.', color: 'purple' },
    { icon: Eye, title: 'Interactive Viewer', desc: 'Explore your 3D model with rotate, zoom, and pan controls in real-time.', color: 'green' },
    { icon: Zap, title: 'Fast Processing', desc: 'Get results in under 30 seconds with our optimized conversion pipeline.', color: 'amber' },
    { icon: Shield, title: 'Secure & Private', desc: 'Your data is encrypted and only visible to you. Full account isolation.', color: 'rose' },
  ];

  const colorMap: Record<string, string> = {
    cyan: 'bg-cyan-500/10 text-cyan-400',
    blue: 'bg-blue-500/10 text-blue-400',
    purple: 'bg-purple-500/10 text-purple-400',
    green: 'bg-green-500/10 text-green-400',
    amber: 'bg-amber-500/10 text-amber-400',
    rose: 'bg-rose-500/10 text-rose-400',
  };

  const steps = [
    { step: '01', title: 'Upload Blueprint', desc: 'Upload your 2D floor plan in JPG, PNG, or PDF format.' },
    { step: '02', title: 'AI Analysis', desc: 'Our engine detects walls, rooms, doors, and windows automatically.' },
    { step: '03', title: 'Generate 3D', desc: 'A complete 3D model is generated from the extracted data.' },
    { step: '04', title: 'Explore & Download', desc: 'View your interactive 3D model and download your files.' },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Box className="w-8 h-8 text-cyan-400" />
              <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Blueprint3D
              </span>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link to="/dashboard"
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-shadow flex items-center gap-2 text-sm">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link to="/login"
                    className="px-4 py-2.5 text-slate-300 hover:text-white font-medium rounded-xl hover:bg-white/5 transition-colors flex items-center gap-2 text-sm">
                    <LogIn className="w-4 h-4" /> Sign In
                  </Link>
                  <Link to="/register"
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-shadow flex items-center gap-2 text-sm">
                    <User className="w-4 h-4" /> Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="w-full h-full" style={{
            backgroundImage: 'linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />
        </div>
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-8">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-cyan-300">2D to 3D Conversion Technology</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Convert 2D Blueprints
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Into 3D Models
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed">
              Transform your architectural blueprints into interactive 3D models.
              Upload, analyze, and visualize your designs in three dimensions — all in your browser.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link to={user ? '/upload' : '/register'}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:scale-105 flex items-center gap-2">
                {user ? 'Upload Blueprint' : 'Get Started Free'}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to={user ? '/dashboard' : '/login'}
                className="px-8 py-4 bg-white/5 border border-white/10 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2">
                {user ? 'My Dashboard' : 'Sign In'}
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {[
                { value: '99%', label: 'Accuracy' },
                { value: '< 30s', label: 'Processing' },
                { value: '500+', label: 'Models Made' },
                { value: '24/7', label: 'Available' },
              ].map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }}
                  className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-2xl font-bold text-cyan-400">{stat.value}</div>
                  <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-950/50">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Powerful <span className="text-cyan-400">Features</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Everything you need to convert and visualize your architectural blueprints.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 hover:border-slate-600 transition-all">
                <div className={`inline-flex p-3 rounded-xl ${colorMap[feature.color]} mb-4`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How It <span className="text-cyan-400">Works</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Four simple steps to transform your 2D blueprints into interactive 3D models.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 flex items-start gap-5">
                <div className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent shrink-0">
                  {step.step}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{step.title}</h3>
                  <p className="text-slate-400 text-sm">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Auth Required Notice */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-950/50">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-cyan-400" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Your Data, Your Privacy
            </h2>
            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
              Create a free account to start uploading blueprints. Every upload is linked to your account —
              only you can see your files, analysis results, and generated 3D models.
            </p>
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {[
                'Personal dashboard',
                'Upload history',
                '3D model library',
                'Search & filter',
                'Download anytime',
                'Delete your data',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-slate-300 justify-center">
                  <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
            {!user && (
              <Link to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:scale-105">
                Create Free Account <ArrowRight className="w-5 h-5" />
              </Link>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Box className="w-6 h-6 text-cyan-400" />
              <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Blueprint3D
              </span>
            </div>
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Blueprint3D. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
