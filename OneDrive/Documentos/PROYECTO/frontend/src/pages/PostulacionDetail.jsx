import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { aspiranteService } from '../services/aspirante.service';
import { AuthContext } from '../context/AuthContext';
import CvUpload from '../components/CvUpload';
import ScoreBreakdown from '../components/ScoreBreakdown';
import StatusBadge from '../components/StatusBadge';
import {
  Save, Send, Loader2, ChevronLeft, AlertCircle,
  CheckCircle, Brain, FileText, RefreshCw, ThumbsUp, ThumbsDown,
} from 'lucide-react';

const FORMACION_LABELS = {
  0: 'Sin especificar',
  1: 'Pregrado / Licenciatura',
  2: 'Especialización',
  3: 'Maestría',
  4: 'Doctorado',
  5: 'Posdoctorado',
};

const NumField = ({ label, hint, name, value, onChange, disabled }) => (
  <div>
    <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
    {hint && <p className="text-xs text-slate-400 mb-1">{hint}</p>}
    <input
      type="number" min={0} value={value ?? 0}
      onChange={(e) => onChange(name, Math.max(0, Number(e.target.value)))}
      disabled={disabled}
      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
    />
  </div>
);

const SectionTitle = ({ children, pts }) => (
  <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4">
    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">{children}</h3>
    {pts && <span className="text-xs text-slate-400 font-medium">máx {pts} pts</span>}
  </div>
);

const emptyData = {
  experienciaAnios: 0, formacionNivel: 0,
  libros: 0, articulosIndexados: 0, articulosNoIndexados: 0, capitulosLibro: 0,
  ponenciasInternacionales: 0, ponenciasNacionales: 0,
  proyectosInvestigacion: 0, gruposInvestigacion: 0, patentes: 0,
  premiosNacionales: 0, premiosInternacionales: 0, reconocimientos: 0,
  observacionesIa: '',
};

const PostulacionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'ADMIN';
  const [app, setApp]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [sending, setSending] = useState(false);
  const [saveOk, setSaveOk]   = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [formData, setFormData] = useState(emptyData);

  const fetchApp = () => {
    setLoading(true);
    aspiranteService.getApplicationById(id)
      .then((data) => {
        setApp(data);
        setFormData({
          experienciaAnios:        data.experienciaAnios        ?? 0,
          formacionNivel:          data.formacionNivel          ?? 0,
          libros:                  data.libros                  ?? 0,
          articulosIndexados:      data.articulosIndexados      ?? 0,
          articulosNoIndexados:    data.articulosNoIndexados     ?? 0,
          capitulosLibro:          data.capitulosLibro          ?? 0,
          ponenciasInternacionales:data.ponenciasInternacionales ?? 0,
          ponenciasNacionales:     data.ponenciasNacionales     ?? 0,
          proyectosInvestigacion:  data.proyectosInvestigacion  ?? 0,
          gruposInvestigacion:     data.gruposInvestigacion     ?? 0,
          patentes:                data.patentes                ?? 0,
          premiosNacionales:       data.premiosNacionales       ?? 0,
          premiosInternacionales:  data.premiosInternacionales  ?? 0,
          reconocimientos:         data.reconocimientos         ?? 0,
          observacionesIa:         data.observacionesIa         ?? '',
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchApp(); }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaveOk(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updated = await aspiranteService.updateExtractedData(id, formData);
      setApp(updated);
      setSaveOk(true);
      setTimeout(() => setSaveOk(false), 3000);
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!window.confirm('¿Enviar postulación? No podrás editarla después.')) return;
    try {
      setSending(true);
      const updated = await aspiranteService.submitApplication(id);
      setApp(updated);
    } catch (err) {
      alert(err.response?.data?.error || 'Error al enviar.');
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    const labels = { ACEPTADO: 'aceptar', RECHAZADO: 'rechazar', EN_PROCESO: 'poner en proceso' };
    if (!window.confirm(`¿Confirmas ${labels[newStatus] || 'cambiar estado de'} esta postulación?`)) return;
    try {
      setUpdatingStatus(true);
      const updated = await aspiranteService.updateStatus(id, newStatus);
      setApp(updated);
    } catch (err) {
      alert(err.response?.data?.error || 'Error al actualizar el estado.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-slate-500 text-sm gap-2">
      <Loader2 size={20} className="animate-spin" /> Cargando postulación...
    </div>
  );
  if (!app) return <div className="text-slate-500 text-sm py-10 text-center">Postulación no encontrada.</div>;

  const isLocked = app.finalizada;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate(-1)}
          className="mt-1 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">{app.convocatoriaTitulo}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{app.convocatoriaDepartamento} — Postulación #{app.id}</p>
        </div>
        <StatusBadge status={app.estado} />
      </div>

      {/* Admin action panel */}
      {isAdmin && (
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-5 py-3">
          <span className="text-sm text-slate-600 font-medium mr-2">Decisión del comité:</span>
          <button
            onClick={() => handleStatusChange('EN_PROCESO')}
            disabled={updatingStatus || app.estado === 'EN_PROCESO'}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm rounded-lg border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 disabled:opacity-40 transition-colors font-medium"
          >
            {updatingStatus ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            En Proceso
          </button>
          <button
            onClick={() => handleStatusChange('ACEPTADO')}
            disabled={updatingStatus || app.estado === 'ACEPTADO'}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 transition-colors font-medium"
          >
            {updatingStatus ? <Loader2 size={14} className="animate-spin" /> : <ThumbsUp size={14} />}
            Aceptar
          </button>
          <button
            onClick={() => handleStatusChange('RECHAZADO')}
            disabled={updatingStatus || app.estado === 'RECHAZADO'}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm rounded-lg border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-40 transition-colors font-medium"
          >
            {updatingStatus ? <Loader2 size={14} className="animate-spin" /> : <ThumbsDown size={14} />}
            Rechazar
          </button>
        </div>
      )}

      {/* Locked banner */}
      {isLocked && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm">
          <AlertCircle size={16} className="shrink-0" />
          <span>Tu postulación fue enviada y está bloqueada. Espera la respuesta del comité.</span>
        </div>
      )}

      {/* AI processing */}
      {!isLocked && app.cvFilePath && !app.iaProcessed && !app.iaError && (
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-xl text-sm">
          <Loader2 size={16} className="animate-spin shrink-0" />
          <span>La IA está procesando tu hoja de vida…</span>
          <button onClick={fetchApp} className="ml-auto text-xs underline font-medium">Recargar</button>
        </div>
      )}

      {/* AI success */}
      {app.iaProcessed && !app.iaError && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
          <CheckCircle size={16} className="shrink-0" />
          <span>La IA analizó tu CV correctamente. Revisa y corrige los datos si es necesario, luego envía tu postulación.</span>
        </div>
      )}

      {/* AI error */}
      {app.iaError && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div>
            <strong>La IA no pudo procesar el CV:</strong>{' '}
            {/* Limpiar artefactos técnicos del mensaje de error */}
            {app.iaError
              .replace(/<EOL>/g, ' ')
              .replace(/\{.*?\}/gs, '')
              .replace(/\s{2,}/g, ' ')
              .trim()
              .split('\n')[0]}
            <p className="mt-1 text-xs opacity-80">
              Puedes ingresar los datos manualmente a continuación.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left column: CV + form ───────────────────────── */}
        <div className="lg:col-span-2 space-y-5">

          {/* CV Upload */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <FileText size={18} className="text-blue-600" />
              <h2 className="text-base font-semibold text-slate-800">Hoja de Vida</h2>
              {app.cvOriginalName && (
                <span className="ml-auto text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                  ✓ {app.cvOriginalName}
                </span>
              )}
            </div>
            {isLocked ? (
              <p className="text-sm text-slate-500">
                CV subido: <strong>{app.cvOriginalName || 'archivo adjunto'}</strong>
              </p>
            ) : (
              <CvUpload postulacionId={id} onSuccess={fetchApp} />
            )}
          </div>

          {/* Scoring form */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-1">
              <Brain size={18} className="text-violet-600" />
              <h2 className="text-base font-semibold text-slate-800">Datos de Evaluación</h2>
              {!isLocked && (
                <span className="ml-auto text-xs text-slate-400">
                  {app.iaProcessed ? 'Extraídos por IA — puedes corregir' : 'Ingresa tus datos manualmente'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mb-5">
              Puntaje máximo: 150 pts — Sube tu CV y la IA completa automáticamente, o ingresa los datos tú mismo.
            </p>

            <div className="space-y-7">
              {/* Experiencia */}
              <div>
                <SectionTitle pts="30 pts">Experiencia Docente</SectionTitle>
                <div className="grid grid-cols-2 gap-4">
                  <NumField
                    label="Años de experiencia docente"
                    hint="6 pts por año, máx 5 años"
                    name="experienciaAnios"
                    value={formData.experienciaAnios}
                    onChange={handleChange}
                    disabled={isLocked}
                  />
                </div>
              </div>

              {/* Formación */}
              <div>
                <SectionTitle pts="30 pts">Formación Académica</SectionTitle>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nivel más alto obtenido
                  </label>
                  <select
                    value={formData.formacionNivel}
                    onChange={(e) => handleChange('formacionNivel', Number(e.target.value))}
                    disabled={isLocked}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 bg-white"
                  >
                    {Object.entries(FORMACION_LABELS).map(([val, lbl]) => (
                      <option key={val} value={val}>{lbl}</option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-400 mt-1">
                    Pregrado=5 | Especialización=10 | Maestría=15 | Doctorado=20 | Posdoctorado=30
                  </p>
                </div>
              </div>

              {/* Producción académica */}
              <div>
                <SectionTitle pts="25 pts">Producción Académica</SectionTitle>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <NumField label="Libros publicados"     hint="5 pts c/u" name="libros"               value={formData.libros}               onChange={handleChange} disabled={isLocked} />
                  <NumField label="Artículos indexados"   hint="3 pts c/u" name="articulosIndexados"   value={formData.articulosIndexados}   onChange={handleChange} disabled={isLocked} />
                  <NumField label="Artículos no index."   hint="2 pts c/u" name="articulosNoIndexados" value={formData.articulosNoIndexados} onChange={handleChange} disabled={isLocked} />
                  <NumField label="Capítulos de libro"    hint="2 pts c/u" name="capitulosLibro"       value={formData.capitulosLibro}       onChange={handleChange} disabled={isLocked} />
                </div>
              </div>

              {/* Ponencias */}
              <div>
                <SectionTitle pts="20 pts">Ponencias y Conferencias</SectionTitle>
                <div className="grid grid-cols-2 gap-4">
                  <NumField label="Internacionales" hint="3 pts c/u" name="ponenciasInternacionales" value={formData.ponenciasInternacionales} onChange={handleChange} disabled={isLocked} />
                  <NumField label="Nacionales"      hint="2 pts c/u" name="ponenciasNacionales"      value={formData.ponenciasNacionales}      onChange={handleChange} disabled={isLocked} />
                </div>
              </div>

              {/* Investigación */}
              <div>
                <SectionTitle pts="25 pts">Investigación</SectionTitle>
                <div className="grid grid-cols-3 gap-4">
                  <NumField label="Proyectos lid/part." hint="5 pts c/u" name="proyectosInvestigacion" value={formData.proyectosInvestigacion} onChange={handleChange} disabled={isLocked} />
                  <NumField label="Grupos Colciencias"  hint="3 pts c/u" name="gruposInvestigacion"    value={formData.gruposInvestigacion}    onChange={handleChange} disabled={isLocked} />
                  <NumField label="Patentes / PI"       hint="5 pts c/u" name="patentes"               value={formData.patentes}               onChange={handleChange} disabled={isLocked} />
                </div>
              </div>

              {/* Premios */}
              <div>
                <SectionTitle pts="20 pts">Premios y Reconocimientos</SectionTitle>
                <div className="grid grid-cols-3 gap-4">
                  <NumField label="Premios internac." hint="5 pts c/u" name="premiosInternacionales" value={formData.premiosInternacionales} onChange={handleChange} disabled={isLocked} />
                  <NumField label="Premios nacionales" hint="3 pts c/u" name="premiosNacionales"     value={formData.premiosNacionales}     onChange={handleChange} disabled={isLocked} />
                  <NumField label="Reconocimientos"    hint="2 pts c/u" name="reconocimientos"       value={formData.reconocimientos}       onChange={handleChange} disabled={isLocked} />
                </div>
              </div>

              {/* Observaciones IA */}
              {(app.iaProcessed || formData.observacionesIa) && (
                <div>
                  <SectionTitle>Observaciones de la IA</SectionTitle>
                  <textarea
                    rows={3}
                    value={formData.observacionesIa}
                    onChange={(e) => handleChange('observacionesIa', e.target.value)}
                    disabled={isLocked}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 resize-none"
                  />
                </div>
              )}
            </div>

            {/* Action buttons */}
            {!isLocked && (
              <div className="flex items-center gap-3 mt-6 pt-5 border-t border-slate-100">
                <button onClick={handleSave} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors">
                  {saving  ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Guardar cambios
                </button>

                {saveOk && (
                  <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                    <CheckCircle size={15} /> Guardado
                  </span>
                )}

                <button onClick={handleSubmit} disabled={sending || !app.cvFilePath}
                  title={!app.cvFilePath ? 'Debes subir tu CV antes de enviar' : ''}
                  className="ml-auto flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
                  {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  Enviar postulación
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Right column: score ─────────────────────────── */}
        <div className="space-y-4">
          <ScoreBreakdown scores={app.scores} totalScore={app.puntuacionTotal} />

          {app.observacionesIa && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Brain size={15} className="text-violet-500" />
                <h3 className="text-sm font-semibold text-slate-700">Análisis de la IA</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{app.observacionesIa}</p>
            </div>
          )}

          {!isLocked && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 space-y-2">
              <p className="font-semibold">¿Cómo funciona?</p>
              <ol className="space-y-1 text-xs list-decimal list-inside">
                <li>Sube tu hoja de vida (PDF o DOCX)</li>
                <li>La IA extrae los datos automáticamente</li>
                <li>Revisa y corrige si es necesario</li>
                <li>Guarda y envía tu postulación</li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostulacionDetail;
