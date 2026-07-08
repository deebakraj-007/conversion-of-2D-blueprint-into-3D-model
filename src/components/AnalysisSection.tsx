import { useState } from 'react';
import { motion } from 'framer-motion';
import { Scan, Loader2, CheckCircle2, Building2, DoorOpen, AppWindow, Maximize2, Layers, Percent } from 'lucide-react';

interface AnalysisSectionProps {
  uploadId: number | null;
  onAnalysisComplete: (results: any) => void;
}

export default function AnalysisSection({ uploadId, onAnalysisComplete }: AnalysisSectionProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [results, setResults] = useState<any>(null);

  const steps = [
    'Scanning blueprint image...',
    'Detecting structural walls...',
    'Identifying rooms and spaces...',
    'Locating doors and entries...',
    'Finding windows and openings...',
    'Calculating dimensions...',
    'Generating analysis report...',
  ];

  const handleAnalyze = async () => {
    if (!uploadId) return;

    setAnalyzing(true);
    setAnalysisStep(0);
    setResults(null);

    // Animate through steps
    for (let i = 0; i < steps.length; i++) {
      setAnalysisStep(i);
      await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));
    }

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId }),
      });

      if (!res.ok) throw new Error('Analysis failed');
      const data = await res.json();

      setResults(data.analysis);
      onAnalysisComplete(data.analysis);
    } catch (err) {
      console.error('Analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Blueprint <span className="text-cyan-400">Analysis</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Our AI engine analyzes your blueprint to detect structural components with high accuracy.
          </p>
        </motion.div>

        {!uploadId && !results && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center py-12 bg-slate-800/50 rounded-2xl border border-slate-700"
          >
            <Scan className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Upload a blueprint first to begin analysis</p>
          </motion.div>
        )}

        {uploadId && !results && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <button
              onClick={handleAnalyze}
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:scale-105 flex items-center gap-3 mx-auto"
            >
              <Scan className="w-5 h-5" />
              Start Blueprint Analysis
            </button>
          </motion.div>
        )}

        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-xl mx-auto"
          >
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                <span className="text-white font-medium">Analyzing Blueprint...</span>
              </div>
              <div className="space-y-3">
                {steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {i < analysisStep ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                    ) : i === analysisStep ? (
                      <Loader2 className="w-5 h-5 text-cyan-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-600 shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        i <= analysisStep ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6 h-2 bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                  animate={{ width: `${((analysisStep + 1) / steps.length) * 100}%` }}
                />
              </div>
            </div>
          </motion.div>
        )}

        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {/* Walls */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-cyan-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-cyan-500/10">
                  <Building2 className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-white font-semibold">Walls</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Count</span><span className="text-white">{results.walls.count}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total Length</span><span className="text-white">{results.walls.totalLength}m</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Thickness</span><span className="text-white">{results.walls.thickness}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Material</span><span className="text-white">{results.walls.material}</span></div>
              </div>
            </motion.div>

            {/* Rooms */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-blue-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Maximize2 className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-white font-semibold">Rooms</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between mb-3"><span className="text-slate-400">Total Rooms</span><span className="text-white">{results.rooms.count}</span></div>
                {results.rooms.detected.slice(0, 4).map((room: any, i: number) => (
                  <div key={i} className="flex justify-between">
                    <span className="text-slate-400">{room.name}</span>
                    <span className="text-white">{room.area}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Doors */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-amber-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <DoorOpen className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="text-white font-semibold">Doors</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Count</span><span className="text-white">{results.doors.count}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Types</span><span className="text-white">{results.doors.types.join(', ')}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Standard Width</span><span className="text-white">{results.doors.width}</span></div>
              </div>
            </motion.div>

            {/* Windows */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-purple-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <AppWindow className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-white font-semibold">Windows</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Count</span><span className="text-white">{results.windows.count}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Types</span><span className="text-white">{results.windows.types.join(', ')}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Avg Size</span><span className="text-white">{results.windows.avgSize}</span></div>
              </div>
            </motion.div>

            {/* Total Area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-green-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <Layers className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="text-white font-semibold">Total Area</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Area</span><span className="text-white">{results.totalArea}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Floors</span><span className="text-white">{results.floors}</span></div>
              </div>
            </motion.div>

            {/* Confidence */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-emerald-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <Percent className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-white font-semibold">Confidence</h3>
              </div>
              <div className="text-center mt-4">
                <div className="text-4xl font-bold text-emerald-400">{results.confidence}</div>
                <p className="text-slate-400 text-sm mt-2">Detection accuracy</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
