import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, FileImage, CheckCircle, Loader2, Trash2, Eye, Search,
  LogOut, Upload, BarChart3, Clock, Download, Sparkles,
  ChevronDown, Filter, Calendar, HardDrive, User, Mail, Shield
} from 'lucide-react';
import ThreeViewer from '../components/ThreeViewer';
import { analyzeBlueprintImage } from '../lib/blueprintAnalyzer';

export default function MyDashboard() {
  const { user, signOut } = useAuth();
  const [blueprints, setBlueprints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBlueprint, setSelectedBlueprint] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  const maxSize = 10 * 1024 * 1024;



  const fetchBlueprints = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      const res = await fetch('/api/user-blueprints', { headers });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setBlueprints(data);
    } catch (err) {
      console.error('Failed to fetch blueprints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBlueprints(); }, []);

  const filteredBlueprints = useMemo(() => {
    return blueprints.filter((bp) => {
      const matchesSearch = bp.original_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || bp.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [blueprints, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: blueprints.length,
    uploaded: blueprints.filter(b => b.status === 'uploaded').length,
    analyzed: blueprints.filter(b => b.status === 'analyzed').length,
    models: blueprints.filter(b => b.model_generated).length,
  }), [blueprints]);

  const handleFileUpload = async (file: File) => {
    if (!allowedTypes.includes(file.type)) { setError('Invalid file type. Use JPG, PNG, or PDF.'); return; }
    if (file.size > maxSize) { setError('File too large. Maximum 10MB.'); return; }
    setError('');
    setUploading(true);
    setUploadProgress(0);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => { resolve((reader.result as string).split(',')[1]); };
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const fileBase64 = await base64Promise;

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + Math.random() * 15, 90));
      }, 200);

      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      const uploadRes = await fetch('/api/upload-file', {
        method: 'POST', headers,
        body: JSON.stringify({ fileName: file.name, fileBase64, contentType: file.type }),
      });
      if (!uploadRes.ok) throw new Error('Upload failed');
      const uploadData = await uploadRes.json();

      const recordRes = await fetch('/api/user-blueprints', {
        method: 'POST', headers,
        body: JSON.stringify({
          original_name: file.name, file_url: uploadData.url,
          file_type: file.type, file_size: file.size,
        }),
      });
      if (!recordRes.ok) throw new Error('Failed to save');

      clearInterval(progressInterval);
      setUploadProgress(100);
      setTimeout(() => { setUploading(false); setUploadProgress(0); fetchBlueprints(); }, 500);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploading(false);
    }
  };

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
      setSelectedBlueprint({ ...blueprint, model_generated: true, status: 'model_generated' });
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

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top Bar */}
      <div className="bg-slate-900/95 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <Box className="w-7 h-7 text-cyan-400" />
              <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Blueprint3D</span>
            </Link>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-slate-800 rounded-xl border border-slate-700">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="text-sm">
                  <p className="text-white font-medium leading-tight">{userName}</p>
                  <p className="text-slate-400 text-xs leading-tight">{user?.email}</p>
                </div>
              </div>
              <button onClick={signOut} className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-all" title="Sign Out">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">
            Welcome back, <span className="text-cyan-400">{userName}</span>
          </h1>
          <p className="text-slate-400">Manage your blueprints and 3D models</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: FileImage, label: 'Total Uploads', value: stats.total, color: 'cyan' },
            { icon: Upload, label: 'Pending', value: stats.uploaded, color: 'blue' },
            { icon: CheckCircle, label: 'Analyzed', value: stats.analyzed, color: 'green' },
            { icon: Box, label: 'Models', value: stats.models, color: 'purple' },
          ].map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${stat.color}-500/10`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Upload Area */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); const file = e.dataTransfer.files[0]; if (file) handleFileUpload(file); }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
              dragActive ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-700 bg-slate-800/30 hover:border-cyan-500/50'
            }`}
          >
            <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); e.target.value = ''; }} className="hidden" />
            <Upload className={`w-10 h-10 mx-auto mb-3 ${dragActive ? 'text-cyan-400' : 'text-slate-500'}`} />
            <h3 className="text-white font-medium mb-1">{dragActive ? 'Drop your blueprint here' : 'Upload New Blueprint'}</h3>
            <p className="text-slate-400 text-sm">Drag & drop or click — JPG, PNG, PDF up to 10MB</p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">{error}</motion.div>
          )}
          {uploading && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                Uploading... <span className="ml-auto text-cyan-400">{Math.round(uploadProgress)}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" animate={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}
        </motion.div>

        {/* Search & Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search blueprints..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 focus:border-cyan-500 text-white placeholder-slate-500 outline-none transition-colors text-sm" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-sm flex items-center gap-2 transition-colors">
              <Filter className="w-4 h-4" />
              Filter
              <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>
          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="mt-3 flex flex-wrap gap-2">
                {['all', 'uploaded', 'analyzed', 'model_generated'].map((s) => (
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
            <p className="text-slate-400">{searchQuery || statusFilter !== 'all' ? 'No blueprints match your search' : 'No blueprints yet. Upload one above!'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBlueprints.map((bp, i) => (
              <motion.div key={bp.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-slate-800/50 rounded-xl border border-slate-700 hover:border-slate-600 transition-all overflow-hidden">
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* File info */}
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

                    {/* Status & Actions */}
                    <div className="flex items-center gap-2 shrink-0">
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

                      {/* Delete */}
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

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="space-y-6">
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

                          <div>
                            {bp.model_generated ? (
                              <div>
                                <h4 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                                  <Box className="w-4 h-4 text-purple-400" /> 3D Model Preview
                                </h4>
                                <div className="rounded-xl overflow-hidden border border-slate-700" style={{ height: '350px' }}>
                                  <ThreeViewer analysisData={bp.analysis_results} />
                                </div>
                              </div>
                            ) : (
                              <div className="h-full min-h-[250px] flex flex-col items-center justify-center border border-dashed border-slate-700 rounded-xl p-6 bg-slate-900/20 text-center">
                                <Box className="w-12 h-12 text-slate-600 mb-3" />
                                <h4 className="text-white font-medium mb-1">3D Model Not Generated</h4>
                                <p className="text-slate-400 text-sm max-w-xs mb-4">Click "Generate 3D" to build the interactive model</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* Profile Section */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mt-12 bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" /> Account Details
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl">
              <User className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Name</p>
                <p className="text-white text-sm">{userName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl">
              <Mail className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="text-white text-sm">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl">
              <HardDrive className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Storage Used</p>
                <p className="text-white text-sm">{formatSize(blueprints.reduce((acc, bp) => acc + (bp.file_size || 0), 0))}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl">
              <Clock className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Member Since</p>
                <p className="text-white text-sm">{(user as any)?.created_at ? formatDate((user as any).created_at) : 'N/A'}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
