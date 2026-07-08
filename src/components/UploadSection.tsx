import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileImage, CheckCircle, AlertCircle, Loader2, Trash2, Eye } from 'lucide-react';

interface UploadSectionProps {
  onUploadComplete: (upload: any) => void;
}

export default function UploadSection({ onUploadComplete }: UploadSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  const validateFile = (file: File) => {
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Please upload JPG, PNG, or PDF files only.');
      return false;
    }
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 10MB.');
      return false;
    }
    setError('');
    return true;
  };

  const handleFile = async (file: File) => {
    if (!validateFile(file)) return;

    setFileName(file.name);
    setUploading(true);
    setUploadProgress(0);
    setSuccess(false);

    // Show preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }

    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const fileBase64 = await base64Promise;

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + Math.random() * 15, 90));
      }, 200);

      // Upload to storage
      const uploadRes = await fetch('/api/upload-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileBase64,
          contentType: file.type,
        }),
      });

      if (!uploadRes.ok) throw new Error('Upload failed');
      const uploadData = await uploadRes.json();

      // Save record to database
      const recordRes = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_name: file.name,
          file_url: uploadData.url,
          file_type: file.type,
          file_size: file.size,
        }),
      });

      if (!recordRes.ok) throw new Error('Failed to save record');
      const record = await recordRes.json();

      clearInterval(progressInterval);
      setUploadProgress(100);
      setSuccess(true);
      onUploadComplete(record);
    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.');
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const resetUpload = () => {
    setPreview(null);
    setFileName('');
    setError('');
    setSuccess(false);
    setUploadProgress(0);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <section id="upload" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Upload Your <span className="text-cyan-400">Blueprint</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Upload your 2D floor plan or architectural blueprint. We support JPG, PNG, and PDF formats up to 10MB.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {/* Upload Area */}
          {!preview && !success && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
                dragActive
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-slate-700 bg-slate-800/50 hover:border-cyan-500/50 hover:bg-slate-800'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleInputChange}
                className="hidden"
              />
              <Upload className={`w-16 h-16 mx-auto mb-4 ${dragActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <h3 className="text-xl font-semibold text-white mb-2">
                {dragActive ? 'Drop your blueprint here' : 'Drag & drop your blueprint'}
              </h3>
              <p className="text-slate-400 mb-4">or click to browse files</p>
              <div className="flex items-center justify-center gap-4 text-sm text-slate-500">
                <span className="px-3 py-1 rounded-full bg-slate-700/50">JPG</span>
                <span className="px-3 py-1 rounded-full bg-slate-700/50">PNG</span>
                <span className="px-3 py-1 rounded-full bg-slate-700/50">PDF</span>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span className="text-red-300 text-sm">{error}</span>
              <button onClick={resetUpload} className="ml-auto text-red-400 hover:text-red-300">
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                <span className="text-slate-300 text-sm">Uploading {fileName}...</span>
                <span className="ml-auto text-cyan-400 text-sm font-medium">{Math.round(uploadProgress)}%</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Preview */}
          {(preview || success) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700"
            >
              {preview && (
                <div className="relative">
                  <img src={preview} alt="Blueprint preview" className="w-full max-h-96 object-contain bg-slate-950" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <span className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Uploaded
                    </span>
                  </div>
                </div>
              )}
              {!preview && success && (
                <div className="p-8 flex items-center justify-center">
                  <div className="text-center">
                    <FileImage className="w-16 h-16 text-cyan-400 mx-auto mb-3" />
                    <p className="text-white font-medium">{fileName}</p>
                    <p className="text-green-400 text-sm mt-1">Successfully uploaded</p>
                  </div>
                </div>
              )}
              <div className="p-4 border-t border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300 text-sm">{fileName}</span>
                </div>
                <button
                  onClick={resetUpload}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Upload Another
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
