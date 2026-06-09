import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { aspiranteService } from '../services/aspirante.service';
import { convocatoriaService } from '../services/convocatoria.service';
import { AuthContext } from '../context/AuthContext';
import { BrainCircuit, Loader2, Eye, Search, Download, RefreshCw } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const Aspirantes = () => {
  const [convocatorias, setConvocatorias] = useState([]);
  const [selectedConv, setSelectedConv] = useState('');
  const [aspirantes, setAspirantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [reanalyzingId, setReanalyzingId] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    convocatoriaService.getAll().then(setConvocatorias).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedConv) {
      setLoading(true);
      aspiranteService.getByConvocatoria(selectedConv)
        .then(setAspirantes)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [selectedConv]);

  const handleReAnalyze = async (id) => {
    try {
      setReanalyzingId(id);
      await aspiranteService.reAnalyze(id);
      // Reload after a delay (AI processing is async)
      setTimeout(() => {
        aspiranteService.getByConvocatoria(selectedConv).then(setAspirantes);
        setReanalyzingId(null);
      }, 3000);
    } catch (err) {
      alert('Error al reanalizar.');
      setReanalyzingId(null);
    }
  };

  const handleExport = async () => {
    if (!selectedConv) return;
    try {
      const blob = await aspiranteService.exportRanking(selectedConv);
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `ranking_conv_${selectedConv}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error al exportar.');
    }
  };

  const filtered = aspirantes.filter((a) => {
    const q = search.toLowerCase();
    return (
      a.nombreCompleto?.toLowerCase().includes(q) ||
      a.email?.toLowerCase().includes(q) ||
      a.cedula?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Gestión de Aspirantes</h1>
        <button
          onClick={handleExport}
          disabled={!selectedConv}
          className="flex items-center gap-2 border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-40 transition-colors"
        >
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={selectedConv}
          onChange={(e) => setSelectedConv(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">— Selecciona una convocatoria —</option>
          {convocatorias.map((c) => (
            <option key={c.id} value={c.id}>{c.titulo}</option>
          ))}
        </select>

        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, email o cédula..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      {!selectedConv ? (
        <div className="text-center py-16 text-slate-400 text-sm">
          Selecciona una convocatoria para ver los aspirantes.
        </div>
      ) : loading ? (
        <div className="flex items-center gap-2 text-slate-500 text-sm py-8 justify-center">
          <Loader2 size={18} className="animate-spin" /> Cargando...
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3">#</th>
                  <th className="px-5 py-3">Aspirante</th>
                  <th className="px-5 py-3">Cédula</th>
                  <th className="px-5 py-3 text-center">Puntaje</th>
                  <th className="px-5 py-3">IA</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((asp, idx) => (
                  <tr key={asp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-bold text-slate-400">{idx + 1}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-900">{asp.nombreCompleto || '—'}</div>
                      <div className="text-xs text-slate-400">{asp.email}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{asp.cedula || '—'}</td>
                    <td className="px-5 py-3 text-center">
                      {asp.puntuacionTotal > 0 ? (
                        <span className="font-bold text-blue-600">{asp.puntuacionTotal}</span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {asp.iaProcessed ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Procesado</span>
                      ) : (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">Pendiente</span>
                      )}
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={asp.estado} /></td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleReAnalyze(asp.id)}
                          disabled={reanalyzingId === asp.id}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Re-analizar con IA"
                        >
                          {reanalyzingId === asp.id
                            ? <Loader2 size={16} className="animate-spin" />
                            : <BrainCircuit size={16} />}
                        </button>
                        <Link
                          to={`/postulacion/${asp.id}`}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Ver detalle"
                        >
                          <Eye size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                      No se encontraron aspirantes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Aspirantes;
