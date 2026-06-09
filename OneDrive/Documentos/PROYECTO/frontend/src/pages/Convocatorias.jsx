import { useState, useEffect, useContext } from 'react';
import { convocatoriaService } from '../services/convocatoria.service';
import { aspiranteService } from '../services/aspirante.service';
import { AuthContext } from '../context/AuthContext';
import { PlusCircle, Edit, Trash2, Calendar, Users, Loader2, X, CheckCircle, FileText } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

// ── Modal to create / edit a convocatoria (admin only) ──────────
const ConvocatoriaModal = ({ convocatoria, onClose, onSaved }) => {
  const isEditing = !!convocatoria;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    titulo: convocatoria?.titulo || '',
    descripcion: convocatoria?.descripcion || '',
    departamento: convocatoria?.departamento || '',
    fechaInicio: convocatoria?.fechaInicio?.slice(0, 10) || '',
    fechaCierre: convocatoria?.fechaCierre?.slice(0, 10) || '',
    puntajeMinimo: convocatoria?.puntajeMinimo || 60,
    plazas: convocatoria?.plazas || 1,
    activa: convocatoria?.activa ?? true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (isEditing) {
        await convocatoriaService.update(convocatoria.id, form);
      } else {
        await convocatoriaService.create(form);
      }
      onSaved();
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Error al guardar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditing ? 'Editar Convocatoria' : 'Nueva Convocatoria'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Título *</label>
            <input
              required value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Docente Ocasional - Ingeniería de Sistemas"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Departamento / Facultad *</label>
            <input
              required
              value={form.departamento}
              onChange={(e) => setForm({ ...form, departamento: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Ingeniería de Sistemas"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Descripción *</label>
            <textarea
              required
              rows={3}
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Describe los requisitos de la convocatoria..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Inicio *</label>
              <input type="date" required value={form.fechaInicio}
                onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Cierre *</label>
              <input type="date" required value={form.fechaCierre}
                onChange={(e) => setForm({ ...form, fechaCierre: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Puntaje Mínimo</label>
              <input type="number" min={0} max={150} value={form.puntajeMinimo}
                onChange={(e) => setForm({ ...form, puntajeMinimo: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Plazas</label>
              <input type="number" min={1} value={form.plazas}
                onChange={(e) => setForm({ ...form, plazas: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="activa" checked={form.activa}
              onChange={(e) => setForm({ ...form, activa: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="activa" className="text-sm text-slate-700">Convocatoria activa</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main Convocatorias page ──────────────────────────────────────
const Convocatorias = () => {
  const [convocatorias, setConvocatorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [applying, setApplying] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const { user } = useContext(AuthContext);

  useEffect(() => { fetchConvocatorias(); }, []);

  const fetchConvocatorias = async () => {
    try {
      setLoading(true);
      const data = user.role === 'ADMIN'
        ? await convocatoriaService.getAll()
        : await convocatoriaService.getActivas();
      setConvocatorias(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostular = async (convId) => {
    try {
      setApplying(convId);
      await aspiranteService.postular(convId);
      setSuccessMsg('¡Postulación creada! Ve a "Mis Postulaciones" para subir tu CV.');
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Error al postularse.');
    } finally {
      setApplying(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta convocatoria?')) return;
    try {
      await convocatoriaService.delete(id);
      fetchConvocatorias();
    } catch (err) {
      alert('No se pudo eliminar.');
    }
  };

  const handleEdit = (conv) => { setEditTarget(conv); setModalOpen(true); };
  const handleNew  = ()     => { setEditTarget(null);  setModalOpen(true); };
  const handleSaved = () => { setModalOpen(false); fetchConvocatorias(); };

  if (loading) return <div className="text-slate-500 text-sm">Cargando convocatorias...</div>;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Convocatorias</h1>
        {user.role === 'ADMIN' && (
          <button onClick={handleNew}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <PlusCircle size={18} /> Nueva Convocatoria
          </button>
        )}
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          <CheckCircle size={16} /> {successMsg}
        </div>
      )}

      <div className="space-y-4">
        {convocatorias.map((conv) => (
          <div key={conv.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col md:flex-row justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h3 className="text-base font-bold text-slate-900">{conv.titulo}</h3>
                <StatusBadge status={conv.activa ? 'ACTIVA' : 'INACTIVA'} />
              </div>
              <p className="text-sm text-slate-600 mb-3 max-w-2xl">{conv.descripcion}</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Users size={12} /> Dpto: {conv.departamento || '—'}</span>
                <span className="flex items-center gap-1"><Calendar size={12} /> Cierre: {conv.fechaCierre ? new Date(conv.fechaCierre).toLocaleDateString('es-CO') : '—'}</span>
                {conv.puntajeMinimo > 0 && <span>Puntaje mínimo: <strong>{conv.puntajeMinimo} pts</strong></span>}
                {conv.plazas > 0 && <span>Plazas: <strong>{conv.plazas}</strong></span>}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {user.role === 'ADMIN' ? (
                <>
                  <button onClick={() => handleEdit(conv)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDelete(conv.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                    <Trash2 size={18} />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handlePostular(conv.id)}
                  disabled={applying === conv.id || !conv.activa}
                  className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                  {applying === conv.id ? <Loader2 size={16} className="animate-spin" /> : null}
                  {conv.activa ? 'Postularme' : 'Cerrada'}
                </button>
              )}
            </div>
          </div>
        ))}

        {convocatorias.length === 0 && (
          <div className="text-center py-14 text-slate-400">
            <FileText size={40} className="mx-auto mb-3 opacity-30" />
            <p>No hay convocatorias disponibles.</p>
          </div>
        )}
      </div>

      {modalOpen && (
        <ConvocatoriaModal
          convocatoria={editTarget}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default Convocatorias;
