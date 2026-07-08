import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import AppLayout from '../components/AppLayout';
import ThreeViewer from '../components/ThreeViewer';
import { analyzeBlueprintImage } from '../lib/blueprintAnalyzer';
import {
  FileImage, Search, Filter, Trash2, Download, Eye,
  Calendar, Box, ChevronDown, Loader2,
  BarChart3, Sparkles, Upload
} from 'lucide-react';

export default function HistoryPage() {
  useAuth();
  const [blueprints, setBlueprints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBlueprint, setSelectedBlueprint] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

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

  useEffect(() => { fetchBlueprints(); }, []);

  const filteredBlueprints = useMemo(() => {
    return blueprints.filter(bp => {
      const matchesSearch = bp.original_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || bp.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [blueprints, searchQuery, statusFilter]);

  const handleDelete = async (id: number) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      await fetch('/api/user-blueprints', {
        method: 'DELETE', headers,
        body: JSON.stringify({ id }),
      });
      setShowDeleteConfirm(null);
      setSelectedBlueprint(null);
      fetchBlueprints();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleAnalyze = async (blueprint: any) => {
    let computedAnalysis = null;
    const imageToAnalyze = blueprint.file_url ? `/api/proxy-image?url=${encodeURIComponent(blueprint.file_url)}` : '';
    if (blueprint.file_type?.startsWith('image/') && imageToAnalyze) {
      try {
        computedAnalysis = await analyzeBlueprintImage(imageToAnalyze);
      } catch (err) {
        console.warn('Visual analysis failed, falling back to default:', err);
      }
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      const res = await fetch('/api/analyze', {
        method: 'POST', headers,
        body: JSON.stringify({
          uploadId: blueprint.id,
          table: 'user_blueprints',
          analysisResults: computedAnalysis
        }),
      });
      if (!res.ok) throw new Error('Analysis failed');
      fetchBlueprints();
    } catch (err) {
      console.error('Analysis error:', err);
    }
  };

  const handleGenerateModel = async (blueprint: any) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      await fetch('/api/user-blueprints', {
        method: 'PUT', headers,
        body: JSON.stringify({ id: blueprint.id, model_generated: true, status: 'model_generated' }),
      });
      fetchBlueprints();
    } catch (err) {
      console.error('Model generation failed:', err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'uploaded': return <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 text-xs font-medium border border-blue-500/20">Uploaded</span>;
      case 'analyzed': return <span className="px-2.5 py-1 rounded-full bg-green-500/15 text-green-400 text-xs font-medium border border-green-500/20">Analyzed</span>;
      case 'model_generated': return <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 text-xs font-medium border border-purple-500/20">Model Ready</span>;
      default: return <span className="px-2.5 py-1 rounded-full bg-slate-500/15 text-slate-400 text-xs font-medium border border-slate-500/20">{status}</span>;
    }
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  const formatSize = (bytes: number) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">My History</h1>
          <p className="text-slate-400">Browse and manage your uploaded blueprints and 3D models</p>
        </motion.div>

        {/* Search & Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search blueprints..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 focus:border-cyan-500 text-white placeholder-slate-500 outline-none transition-colors text-sm" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-sm flex items-center gap-2 transition-colors">
              <Filter className="w-4 h-4" /> Filter
              <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>
          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="mt-3 flex flex-wrap gap-2">
                {['all', 'uploaded', 'analyzed', 'model_generated'].map(s => (
                  <button key={s} onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      statusFilter === s ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-white'
                    }`}>
                    {s === 'all' ? 'All' : s === 'model_generated' ? 'Model Ready' : s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Blueprint List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
        ) : filteredBlueprints.length === 0 ? (
          <div className="text-center py-16 bg-slate-800/30 rounded-2xl border border-slate-700/50">
            <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">{searchQuery || statusFilter !== 'all' ? 'No blueprints match your search' : 'No blueprints yet'}</p>
            <Link to="/upload" className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/20 transition-colors text-sm">
              <Upload className="w-4 h-4" /> Upload your first blueprint
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBlueprints.map((bp, i) => (
              <motion.div key={bp.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-slate-800/50 rounded-xl border border-slate-700 hover:border-slate-600 transition-all overflow-hidden">
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center shrink-0">
                        <FileImage className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-white font-medium truncate">{bp.original_name}</p>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                          <span>{bp.file_type?.split('/')[1]?.toUpperCase()}</span>
                          <span>{formatSize(bp.file_size)}</span>
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(bp.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {getStatusBadge(bp.status)}

                      {bp.status === 'uploaded' && (
                        <button onClick={() => handleAnalyze(bp)}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium hover:bg-cyan-500/20 transition-colors flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Analyze
                        </button>
                      )}
                      {bp.status === 'analyzed' && !bp.model_generated && (
                        <button onClick={() => handleGenerateModel(bp)}
                          className="px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium hover:bg-purple-500/20 transition-colors flex items-center gap-1">
                          <Box className="w-3 h-3" /> Generate 3D
                        </button>
                      )}
                      {bp.analysis_results && (
                        <button onClick={() => setSelectedBlueprint(selectedBlueprint?.id === bp.id ? null : bp)}
                          className="px-3 py-1.5 rounded-lg bg-slate-700/50 border border-slate-600 text-slate-300 text-xs font-medium hover:bg-slate-700 transition-colors flex items-center gap-1">
                          <Eye className="w-3 h-3" /> View
                        </button>
                      )}
                      {bp.file_url && (
                        <a href={bp.file_url} target="_blank" rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-cyan-400 transition-colors" title="Download">
                          <Download className="w-4 h-4" />
                        </a>
                      )}

                      {showDeleteConfirm === bp.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(bp.id)} className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs hover:bg-red-500/30">Yes</button>
                          <button onClick={() => setShowDeleteConfirm(null)} className="px-2 py-1 rounded bg-slate-700 text-slate-400 text-xs hover:bg-slate-600">No</button>
                        </div>
                      ) : (
                        <button onClick={() => setShowDeleteConfirm(bp.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-red-400 transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {selectedBlueprint?.id === bp.id && bp.analysis_results && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-700 overflow-hidden">
                      <div className="p-5">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                          <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                            <p className="text-cyan-400 text-lg font-bold">{bp.analysis_results.walls?.count}</p>
                            <p className="text-slate-400 text-xs">Walls</p>
                          </div>
                          <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                            <p className="text-blue-400 text-lg font-bold">{bp.analysis_results.rooms?.count}</p>
                            <p className="text-slate-400 text-xs">Rooms</p>
                          </div>
                          <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                            <p className="text-amber-400 text-lg font-bold">{bp.analysis_results.doors?.count}</p>
                            <p className="text-slate-400 text-xs">Doors</p>
                          </div>
                          <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                            <p className="text-purple-400 text-lg font-bold">{bp.analysis_results.windows?.count}</p>
                            <p className="text-slate-400 text-xs">Windows</p>
                          </div>
                        </div>

                        {/* 3D Model Preview - Full Width */}
                        <div className="mb-8">
                          {bp.model_generated ? (
                            <div>
                              <h4 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                                <Box className="w-4 h-4 text-purple-400" /> 3D Model Preview
                              </h4>
                              <div className="rounded-xl overflow-hidden border border-slate-700 h-[500px]">
                                <ThreeViewer analysisData={bp.analysis_results} />
                              </div>
                            </div>
                          ) : (
                            <div className="min-h-[250px] flex flex-col items-center justify-center border border-dashed border-slate-700 rounded-xl p-6 bg-slate-900/20 text-center">
                              <Box className="w-12 h-12 text-slate-600 mb-3" />
                              <h4 className="text-white font-medium mb-1">3D Model Not Generated</h4>
                              <p className="text-slate-400 text-sm max-w-xs mb-4">Click "Generate 3D" to build the interactive model</p>
                            </div>
                          )}
                        </div>

                        {/* 2D Blueprint and Detected Rooms - Side by Side */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {bp.file_url && (bp.file_type?.startsWith('image/') || bp.file_url.match(/\.(jpg|jpeg|png|webp)/i)) && (
                            <div>
                              <h4 className="text-sm font-medium text-slate-300 mb-3">Original 2D Blueprint</h4>
                              <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 p-2 flex items-center justify-center h-[350px]">
                                <img src={bp.file_url} alt="Original Blueprint" className="max-w-full max-h-full object-contain" />
                              </div>
                            </div>
                          )}

                          {bp.analysis_results.rooms?.detected && (
                            <div>
                              <h4 className="text-sm font-medium text-slate-300 mb-3">Detected Rooms</h4>
                              <div className="grid grid-cols-2 gap-2">
                                {bp.analysis_results.rooms.detected.map((room: any, ri: number) => (
                                  <span key={ri} className="px-3 py-2 rounded-lg bg-slate-900/50 border border-slate-750 text-xs text-slate-300 flex justify-between">
                                    <span>{room.name}</span>
                                    <span className="text-cyan-400 font-semibold">{room.area}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
