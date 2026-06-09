import { useState, useRef } from 'react';
import { Upload, FileText, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { aspiranteService } from '../services/aspirante.service';

const CvUpload = ({ postulacionId, onSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState(null); // null | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;

    // Validate type
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      setStatus('error');
      setMessage('Solo se permiten archivos PDF o DOCX.');
      return;
    }

    // Validate size (20 MB)
    if (file.size > 20 * 1024 * 1024) {
      setStatus('error');
      setMessage('El archivo supera el tamaño máximo de 20 MB.');
      return;
    }

    try {
      setUploading(true);
      setStatus(null);
      setProgress(0);
      await aspiranteService.uploadCv(postulacionId, file, setProgress);
      setStatus('success');
      setMessage('CV cargado. La IA está procesando tu hoja de vida...');
      if (onSuccess) onSuccess();
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Error al subir el archivo. Inténtalo de nuevo.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
          ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}
          ${uploading ? 'pointer-events-none opacity-70' : ''}`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={32} className="animate-spin text-blue-600" />
            <p className="text-sm font-medium text-slate-700">Subiendo... {progress}%</p>
            <div className="w-full max-w-xs bg-slate-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload size={32} className="text-slate-400" />
            <p className="text-sm font-semibold text-slate-700">
              Arrastra tu CV aquí o <span className="text-blue-600">selecciona archivo</span>
            </p>
            <p className="text-xs text-slate-400">PDF o DOCX — máximo 20 MB</p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {status === 'success' && (
        <div className="mt-3 flex items-start gap-2 bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700">
          <CheckCircle size={16} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {status === 'error' && (
        <div className="mt-3 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          <XCircle size={16} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
};

export default CvUpload;
