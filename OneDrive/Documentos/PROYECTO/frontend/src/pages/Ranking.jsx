import { useState, useEffect } from 'react';
import { aspiranteService } from '../services/aspirante.service';
import { convocatoriaService } from '../services/convocatoria.service';
import { TrendingUp, Medal, Download, Loader2, RefreshCw } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const medalColor = (pos) => {
  if (pos === 1) return 'text-yellow-500';
  if (pos === 2) return 'text-slate-400';
  if (pos === 3) return 'text-amber-600';
  return 'text-slate-300';
};

const Ranking = () => {
  const [convocatorias, setConvocatorias] = useState([]);
  const [selectedConv, setSelectedConv] = useState('');
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recalculating, setRecalculating] = useState(false);

  useEffect(() => {
    convocatoriaService.getAll().then(setConvocatorias).catch(console.error);
  }, []);

  const fetchRanking = (convId) => {
    if (!convId) return;
    setLoading(true);
    aspiranteService.getRanking(convId)
      .then(setRanking)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRanking(selectedConv); }, [selectedConv]);

  const handleRecalculate = async () => {
    if (!selectedConv) return;
    try {
      setRecalculating(true);
      // Re-trigger AI + scoring for the convocatoria (admin action)
      await aspiranteService.getRanking(selectedConv); // backend recalculates on GET (or POST to /recalcular)
      fetchRanking(selectedConv);
    } finally {
      setRecalculating(false);
    }
  };

  const handleExport = async () => {
    if (!selectedConv) return;
    try {
      const blob = await aspiranteService.exportRanking(selectedConv);
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `ranking_${selectedConv}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch { alert('Error al exportar.'); }
  };

  const totalMax = 150; // max possible score

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <TrendingUp size={22} className="text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900">Ranking de Aspirantes</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={handleRecalculate} disabled={!selectedConv || recalculating}
            className="flex items-center gap-2 border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-40">
            {recalculating ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
            Recalcular
          </button>
          <button onClick={handleExport} disabled={!selectedConv}
            className="flex items-center gap-2 border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-40">
            <Download size={15} /> Exportar CSV
          </button>
        </div>
      </div>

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

      {!selectedConv ? (
        <div className="text-center py-16 text-slate-400 text-sm">Selecciona una convocatoria para ver el ranking.</div>
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-slate-500 text-sm">
          <Loader2 size={18} className="animate-spin" /> Cargando ranking...
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 text-left">Pos.</th>
                  <th className="px-5 py-3 text-left">Aspirante</th>
                  <th className="px-5 py-3 text-center">Total</th>
                  <th className="px-5 py-3 text-center">Exp.</th>
                  <th className="px-5 py-3 text-center">Form.</th>
                  <th className="px-5 py-3 text-center">Prod.</th>
                  <th className="px-5 py-3 text-center">Pon.</th>
                  <th className="px-5 py-3 text-center">Inv.</th>
                  <th className="px-5 py-3 text-center">Prem.</th>
                  <th className="px-5 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ranking.map((asp, idx) => (
                  <tr key={asp.id} className={`hover:bg-slate-50 transition-colors ${idx < 3 ? 'font-medium' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1">
                        <Medal size={16} className={medalColor(idx + 1)} />
                        <span>{idx + 1}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-900">{asp.nombreCompleto || `${asp.firstName} ${asp.lastName}`}</div>
                      <div className="text-xs text-slate-400">{asp.email}</div>
                      {/* Score bar */}
                      <div className="w-32 bg-slate-100 rounded-full h-1.5 mt-1">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${Math.min((asp.puntuacionTotal / totalMax) * 100, 100)}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-center font-bold text-blue-600">{asp.puntuacionTotal ?? 0}</td>
                    <td className="px-5 py-3 text-center text-slate-600">{asp.scores?.experiencia ?? 0}</td>
                    <td className="px-5 py-3 text-center text-slate-600">{asp.scores?.formacion ?? 0}</td>
                    <td className="px-5 py-3 text-center text-slate-600">{asp.scores?.produccion ?? 0}</td>
                    <td className="px-5 py-3 text-center text-slate-600">{asp.scores?.ponencias ?? 0}</td>
                    <td className="px-5 py-3 text-center text-slate-600">{asp.scores?.investigacion ?? 0}</td>
                    <td className="px-5 py-3 text-center text-slate-600">{asp.scores?.premios ?? 0}</td>
                    <td className="px-5 py-3"><StatusBadge status={asp.estado} /></td>
                  </tr>
                ))}
                {ranking.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-5 py-12 text-center text-slate-400">
                      No hay aspirantes con postulaciones enviadas en esta convocatoria.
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

export default Ranking;
