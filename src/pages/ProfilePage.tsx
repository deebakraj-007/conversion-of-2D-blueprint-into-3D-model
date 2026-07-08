import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import AppLayout from '../components/AppLayout';
import supabase from '../lib/supabase';
import {
  User, Mail, Calendar, HardDrive, Shield,
  FileImage, Box, CheckCircle
} from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [blueprints, setBlueprints] = useState<any[]>([]);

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
    }
  };

  useEffect(() => {
    fetchBlueprints();
  }, []);

  const stats = useMemo(() => ({
    total: blueprints.length,
    models: blueprints.filter(b => b.model_generated).length,
    storage: blueprints.reduce((acc, bp) => acc + (bp.file_size || 0), 0),
  }), [blueprints]);

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Profile</h1>
          <p className="text-slate-400">View and manage your account information</p>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden mb-8"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-600/10 p-8 border-b border-slate-700">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-cyan-500/20">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">{userName}</h2>
                <p className="text-slate-400">{user?.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2.5 py-1 rounded-full bg-green-500/15 text-green-400 text-xs font-medium border border-green-500/20 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl">
                <div className="p-2 rounded-lg bg-cyan-500/10">
                  <User className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Full Name</p>
                  <p className="text-white font-medium">{userName}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Mail className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Email Address</p>
                  <p className="text-white font-medium">{user?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <Calendar className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Member Since</p>
                  <p className="text-white font-medium">{formatDate((user as any)?.created_at)}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <Shield className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Account Type</p>
                  <p className="text-white font-medium">Free Plan</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Usage Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-cyan-400" />
            Usage Statistics
          </h3>

          <div className="grid sm:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mx-auto mb-3">
                <FileImage className="w-8 h-8 text-cyan-400" />
              </div>
              <p className="text-3xl font-bold text-white mb-1">{stats.total}</p>
              <p className="text-sm text-slate-400">Total Uploads</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-3">
                <Box className="w-8 h-8 text-purple-400" />
              </div>
              <p className="text-3xl font-bold text-white mb-1">{stats.models}</p>
              <p className="text-sm text-slate-400">3D Models Generated</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-3">
                <HardDrive className="w-8 h-8 text-green-400" />
              </div>
              <p className="text-3xl font-bold text-white mb-1">{formatSize(stats.storage)}</p>
              <p className="text-sm text-slate-400">Storage Used</p>
            </div>
          </div>
        </motion.div>

        {/* Security Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-400" />
            Security & Privacy
          </h3>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 bg-slate-900/50 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium text-sm">Data Isolation</p>
                <p className="text-slate-400 text-xs mt-0.5">Your blueprints and models are only visible to you</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-slate-900/50 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium text-sm">Secure Authentication</p>
                <p className="text-slate-400 text-xs mt-0.5">Your account is protected with industry-standard encryption</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-slate-900/50 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium text-sm">Private Storage</p>
                <p className="text-slate-400 text-xs mt-0.5">All uploaded files are stored securely and linked only to your account</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
