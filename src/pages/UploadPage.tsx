import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import AppLayout from '../components/AppLayout';
import ThreeViewer from '../components/ThreeViewer';
import { analyzeBlueprintImage } from '../lib/blueprintAnalyzer';
import {
  Upload, CheckCircle, AlertCircle, Loader2,
  Scan, Sparkles, Box, X, Eye, Clock
} from 'lucide-react';

type WorkflowStep = 'upload' | 'analyzing' | 'analyzed' | 'generating' | 'complete';

export default function UploadPage() {
  useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<WorkflowStep>('upload');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [currentUpload, setCurrentUpload] = useState<any>(null);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [analysisStep, setAnalysisStep] = useState(0);

  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  const maxSize = 10 * 1024 * 1024;

  const analysisSteps = [
    'Scanning blueprint image...',
    'Detecting structural walls...',
    'Identifying rooms and spaces...',
    'Locating doors and entries...',
    'Finding windows and openings...',
    'Calculating dimensions...',
    'Generating analysis report...',
  ];

  const handleFile = async (file: File) => {
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Please upload JPG, PNG, or PDF files only.');
      return;
    }
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 10MB.');
      return;
    }
    setError('');
    setFileName(file.name);
    setUploading(true);
    setUploadProgress(0);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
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
      const record = await recordRes.json();

      clearInterval(progressInterval);
      setUploadProgress(100);
      setCurrentUpload(record);

      setTimeout(() => {
        setUploading(false);
        setStep('analyzed');
      }, 500);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!currentUpload) return;
    setStep('analyzing');
    setAnalysisStep(0);

    let computedAnalysis = null;
    const imageToAnalyze = preview || (currentUpload.file_url ? `/api/proxy-image?url=${encodeURIComponent(currentUpload.file_url)}` : '');
    if (currentUpload.file_type?.startsWith('image/') && imageToAnalyze) {
      try {
        computedAnalysis = await analyzeBlueprintImage(imageToAnalyze);
      } catch (err) {
        console.warn('Visual analysis failed, falling back to default:', err);
      }
    }

    for (let i = 0; i < analysisSteps.length; i++) {
      setAnalysisStep(i);
      await new Promise(r => setTimeout(r, 400 + Math.random() * 200));
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      const res = await fetch('/api/analyze', {
        method: 'POST', headers,
        body: JSON.stringify({
          uploadId: currentUpload.id,
          table: 'user_blueprints',
          analysisResults: computedAnalysis
        }),
      });
      if (!res.ok) throw new Error('Analysis failed');
      const data = await res.json();
      setAnalysisData(data.analysis);
      setStep('analyzed');
    } catch (err) {
      console.error('Analysis error:', err);
      setStep('analyzed');
    }
  };

  const handleGenerateModel = async () => {
    if (!currentUpload) return;
    setStep('generating');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      await fetch('/api/user-blueprints', {
        method: 'PUT', headers,
        body: JSON.stringify({ id: currentUpload.id, model_generated: true, status: 'model_generated' }),
      });

      await new Promise(r => setTimeout(r, 1500));
      setStep('complete');
    } catch (err) {
      console.error('Model generation failed:', err);
      setStep('analyzed');
    }
  };

  const resetWorkflow = () => {
    setStep('upload');
    setPreview(null);
    setFileName('');
    setError('');
    setCurrentUpload(null);
    setAnalysisData(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Upload Blueprint</h1>
          <p className="text-slate-400">Upload your 2D blueprint, analyze it, and generate a 3D model</p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {['Upload', 'Analyze', 'Generate 3D', 'Complete'].map((label, i) => {
            const stepIndex = ['upload', 'analyzing', 'generating', 'complete'].indexOf(step);
            const isActive = i <= stepIndex || (step === 'analyzed' && i <= 1);
            return (
              <div key={i} className="flex items-center gap-2 shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isActive ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-400'
                }`}>
                  {i + 1}
                </div>
                <span className={`text-sm ${isActive ? 'text-white' : 'text-slate-500'}`}>{label}</span>
                {i < 3 && <div className={`w-8 h-0.5 ${isActive && i < stepIndex ? 'bg-cyan-500' : 'bg-slate-700'}`} />}
              </div>
            );
          })}
        </div>

        {/* Step 1: Upload */}
        {step === 'upload' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {!preview && !uploading && (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => { e.preventDefault(); setDragActive(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all ${
                  dragActive ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-700 bg-slate-800/30 hover:border-cyan-500/50'
                }`}
              >
                <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} className="hidden" />
                <Upload className={`w-16 h-16 mx-auto mb-4 ${dragActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <h3 className="text-xl font-semibold text-white mb-2">
                  {dragActive ? 'Drop your blueprint here' : 'Drag & drop your blueprint'}
                </h3>
                <p className="text-slate-400 mb-4">or click to browse files</p>
                <div className="flex items-center justify-center gap-3 text-sm text-slate-500">
                  <span className="px-3 py-1 rounded-full bg-slate-700/50">JPG</span>
                  <span className="px-3 py-1 rounded-full bg-slate-700/50">PNG</span>
                  <span className="px-3 py-1 rounded-full bg-slate-700/50">PDF</span>
                  <span className="text-slate-600">•</span>
                  <span>Max 10MB</span>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <span className="text-red-300 text-sm">{error}</span>
                <button onClick={resetWorkflow} className="ml-auto text-red-400 hover:text-red-300"><X className="w-4 h-4" /></button>
              </div>
            )}

            {uploading && (
              <div className="mt-6 bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                  <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                  <span className="text-white">Uploading {fileName}...</span>
                  <span className="ml-auto text-cyan-400 font-medium">{Math.round(uploadProgress)}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                    animate={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {preview && !uploading && (
              <div className="bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700">
                <img src={preview} alt="Preview" className="w-full max-h-80 object-contain bg-slate-950" />
                <div className="p-4 border-t border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-white text-sm">{fileName}</span>
                  </div>
                  <button onClick={resetWorkflow} className="text-sm text-slate-400 hover:text-white">Upload Another</button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Step 2: Analyzing */}
        {step === 'analyzing' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto">
            <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                <span className="text-white font-medium">Analyzing Blueprint...</span>
              </div>
              <div className="space-y-3">
                {analysisSteps.map((s, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {i < analysisStep ? <CheckCircle className="w-5 h-5 text-green-400 shrink-0" /> :
                     i === analysisStep ? <Loader2 className="w-5 h-5 text-cyan-400 animate-spin shrink-0" /> :
                     <div className="w-5 h-5 rounded-full border-2 border-slate-600 shrink-0" />}
                    <span className={`text-sm ${i <= analysisStep ? 'text-slate-200' : 'text-slate-500'}`}>{s}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 h-2 bg-slate-700 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                  animate={{ width: `${((analysisStep + 1) / analysisSteps.length) * 100}%` }} />
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Analyzed - Show results + Generate button */}
        {step === 'analyzed' && analysisData && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Blueprint Preview */}
            {preview && (
              <div className="mb-6 bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700">
                <img src={preview} alt="Blueprint" className="w-full max-h-60 object-contain bg-slate-950" />
              </div>
            )}

            {/* Analysis Results */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
              {[
                { label: 'Walls', value: analysisData.walls?.count, color: 'cyan' },
                { label: 'Rooms', value: analysisData.rooms?.count, color: 'blue' },
                { label: 'Doors', value: analysisData.doors?.count, color: 'amber' },
                { label: 'Windows', value: analysisData.windows?.count, color: 'purple' },
                { label: 'Area', value: analysisData.totalArea, color: 'green' },
                { label: 'Confidence', value: analysisData.confidence, color: 'emerald' },
              ].map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                  className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 text-center">
                  <p className={`text-2xl font-bold text-${item.color}-400`}>{item.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Room Details */}
            {analysisData.rooms?.detected && (
              <div className="mb-8 bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-400" /> Detected Rooms
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {analysisData.rooms.detected.map((room: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                      <span className="text-slate-300 text-sm">{room.name}</span>
                      <span className="text-white text-sm font-medium">{room.area}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Generate Button */}
            <div className="text-center">
              <motion.button
                onClick={handleGenerateModel}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all flex items-center gap-3 mx-auto"
              >
                <Sparkles className="w-5 h-5" />
                Generate 3D Model
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Step 3b: Analyzed but no data yet - show analyze button */}
        {step === 'analyzed' && !analysisData && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            {preview && (
              <div className="mb-8 max-w-lg mx-auto bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700">
                <img src={preview} alt="Blueprint" className="w-full max-h-60 object-contain bg-slate-950" />
              </div>
            )}
            <Scan className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Blueprint Uploaded Successfully</h3>
            <p className="text-slate-400 mb-6">Ready to analyze your blueprint and detect structural components</p>
            <motion.button
              onClick={handleAnalyze}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all flex items-center gap-3 mx-auto"
            >
              <Scan className="w-5 h-5" />
              Start Analysis
            </motion.button>
          </motion.div>
        )}

        {/* Step 4: Generating */}
        {step === 'generating' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-6">
              <Box className="w-10 h-10 text-purple-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Generating 3D Model...</h3>
            <p className="text-slate-400">Building your interactive 3D visualization</p>
            <div className="mt-6 max-w-xs mx-auto h-2 bg-slate-700 rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.5 }} />
            </div>
          </motion.div>
        )}

        {/* Step 5: Complete */}
        {step === 'complete' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="text-center mb-8">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
                className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </motion.div>
              <h3 className="text-xl font-semibold text-white mb-2">3D Model Generated!</h3>
              <p className="text-slate-400">Your interactive 3D model is ready. Explore it below.</p>
            </div>

            <ThreeViewer analysisData={analysisData} />

            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Walls', value: analysisData?.walls?.count || 0 },
                { label: 'Rooms', value: analysisData?.rooms?.count || 0 },
                { label: 'Doors', value: analysisData?.doors?.count || 0 },
                { label: 'Windows', value: analysisData?.windows?.count || 0 },
              ].map((item, i) => (
                <div key={i} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 text-center">
                  <p className="text-2xl font-bold text-white">{item.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.button
                onClick={resetWorkflow}
                whileHover={{ scale: 1.05 }}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl flex items-center gap-2"
              >
                <Upload className="w-5 h-5" />
                Upload Another Blueprint
              </motion.button>
              <motion.button
                onClick={() => navigate('/history')}
                whileHover={{ scale: 1.05 }}
                className="px-6 py-3 bg-slate-800 border border-slate-700 text-white font-semibold rounded-xl flex items-center gap-2 hover:bg-slate-700 transition-colors"
              >
                <Clock className="w-5 h-5" />
                View History
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
