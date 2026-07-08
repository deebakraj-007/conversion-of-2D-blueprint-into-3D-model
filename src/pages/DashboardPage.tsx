import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import AppLayout from '../components/AppLayout';
import supabase from '../lib/supabase';
import {
  Upload, Clock, Box, TrendingUp, FileImage,
  ArrowRight, Sparkles, Zap
} from 'lucide-react';

interface Blueprint {
  id: number;
  original_name: string;
  status: string;
  model_generated: boolean;
  created_at: string;
  file_size: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);
  const [loading, setLoading] = useState(true);

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const fetchBlueprints = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      const res = await fetch('/api/user-blueprints', { headers });
      if (res.ok) {
        const data = await res.json();
        setBlueprints(data);
      }
    } catch (err) {
      console.error('Failed to fetch:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlueprints();
  }, []);

  const stats = useMemo(() => ({
    total: blueprints.length,
    uploaded: blueprints.filter(b => b.status === 'uploaded').length,
    analyzed: blueprints.filter(b => b.status === 'analyzed').length,
    models: blueprints.filter(b => b.model_generated).length,
  }), [blueprints]);

  const recentBlueprints = useMemo(() => blueprints.slice(0, 3), [blueprints]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'uploaded':
        return <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 text-xs border border-blue-500/20">Uploaded</span>;
      case 'analyzed':
        return <span className="px-2 py-0.5 rounded-full bg-green-500/15 text-green-400 text-xs border border-green-500/20">Analyzed</span>;
      case 'model_generated':
        return <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 text-xs border border-purple-500/20">Model Ready</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-400 text-xs border border-slate-500/20">{status}</span>;
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome back, <span className="text-cyan-400">{userName}</span>
          </h1>
          <p className="text-slate-400 text-lg">
            Manage your blueprints and 3D models
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: FileImage, label: 'Total Uploads', value: stats.total, color: 'cyan', bg: 'from-cyan-500/20 to-blue-500/20' },
            { icon: Upload, label: 'Pending', value: stats.uploaded, color: 'blue', bg: 'from-blue-500/20 to-indigo-500/20' },
            { icon: TrendingUp, label: 'Analyzed', value: stats.analyzed, color: 'green', bg: 'from-green-500/20 to-emerald-500/20' },
            { icon: Box, label: '3D Models', value: stats.models, color: 'purple', bg: 'from-purple-500/20 to-pink-500/20' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700 hover:border-slate-600 transition-all"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
              </div>
              <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-sm text-slate-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 gap-4 mb-8"
        >
          <Link
            to="/upload"
            className="group bg-gradient-to-br from-cyan-500/10 to-blue-600/10 rounded-2xl p-6 border border-cyan-500/20 hover:border-cyan-500/40 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Upload className="w-6 h-6 text-cyan-400" />
              </div>
              <ArrowRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Upload Blueprint</h3>
            <p className="text-slate-400 text-sm">
              Upload a new 2D blueprint and convert it to an interactive 3D model
            </p>
          </Link>

          <Link
            to="/history"
            className="group bg-gradient-to-br from-purple-500/10 to-pink-600/10 rounded-2xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-400" />
              </div>
              <ArrowRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">View History</h3>
            <p className="text-slate-400 text-sm">
              Browse your upload history and manage your generated 3D models
            </p>
          </Link>
        </motion.div>

        {/* Recent Uploads */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden"
        >
          <div className="p-5 border-b border-slate-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Uploads</h2>
            <Link to="/history" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-slate-400 text-sm">Loading your blueprints...</p>
            </div>
          ) : recentBlueprints.length === 0 ? (
            <div className="p-12 text-center">
              <Sparkles className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 mb-4">No blueprints yet</p>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/20 transition-colors text-sm"
              >
                <Upload className="w-4 h-4" />
                Upload your first blueprint
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-700">
              {recentBlueprints.map((bp) => (
                <div key={bp.id} className="p-4 hover:bg-slate-700/20 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center shrink-0">
                      <FileImage className="w-5 h-5 text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{bp.original_name}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span>{formatDate(bp.created_at)}</span>
                        <span>•</span>
                        <span>{(bp.file_size / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                    </div>
                    {getStatusBadge(bp.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Pro Tip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-2xl p-6 border border-amber-500/20"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1">Pro Tip</h3>
              <p className="text-slate-300 text-sm">
                For best results, upload high-resolution blueprints (PNG or JPG) with clear wall lines and room labels.
                Our AI analysis works best with architectural floor plans.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
