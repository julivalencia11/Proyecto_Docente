import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { aspiranteService } from '../services/aspirante.service';
import { Link } from 'react-router-dom';
import { Users, FileText, CheckCircle, Clock, TrendingUp, Upload, Eye, BarChart2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ScoreBreakdown from '../components/ScoreBreakdown';

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-900">{value ?? 0}</p>
      <p className="text-sm text-slate-500">{label}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  </div>
);

// ── Admin Dashboard ────────────────────────────────────────────
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aspiranteService.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="text-slate-500 text-sm py-10 text-center">Cargando estadísticas...</div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Administrativo</h1>
        <p className="text-slate-500 text-sm mt-1">Universidad de Caldas — Sistema de Evaluación Docente</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="Total Postulaciones"  value={stats?.totalAspirantes}      color="bg-blue-500" />
        <StatCard icon={FileText}    label="Convocatorias Activas" value={stats?.convocatoriasActivas} color="bg-violet-500" sub={`de ${stats?.convocatoriasTotal ?? 0} totales`} />
        <StatCard icon={CheckCircle} label="Aceptados"            value={stats?.aspirantesAceptados}  color="bg-emerald-500" />
        <StatCard icon={Clock}       label="En Proceso"           value={stats?.aspirantesEnviados}   color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Acceso Rápido</h3>
          <div className="space-y-3">
            <Link to="/convocatorias"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-sm text-slate-700 transition-colors border border-slate-100">
              <FileText size={18} className="text-violet-500" /> Gestionar Convocatorias
            </Link>
            <Link to="/aspirantes"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-sm text-slate-700 transition-colors border border-slate-100">
              <Users size={18} className="text-blue-500" /> Ver Aspirantes y CVs
            </Link>
            <Link to="/ranking"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-sm text-slate-700 transition-colors border border-slate-100">
              <TrendingUp size={18} className="text-emerald-500" /> Ranking General
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Resumen del Proceso</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Total postulaciones</span>
              <span className="font-semibold text-slate-900">{stats?.totalAspirantes ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Enviadas / En proceso</span>
              <span className="font-semibold text-amber-600">{stats?.aspirantesEnviados ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Rechazadas</span>
              <span className="font-semibold text-red-500">{stats?.aspirantesRechazados ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-600">Promedio de puntaje</span>
              <span className="font-semibold text-blue-600">{stats?.promedioGeneral ?? 0} pts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Aspirante Dashboard ────────────────────────────────────────
const AspiranteDashboard = () => {
  const { user, getDisplayName } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aspiranteService.getMyApplications()
      .then(setApplications)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bienvenido, {getDisplayName()}</h1>
        <p className="text-slate-500 text-sm mt-1">Panel del Aspirante — Universidad de Caldas</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Mi Perfil</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Cédula</span>
            <span className="font-medium text-slate-700">{user?.cedula || '—'}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Email</span>
            <span className="font-medium text-slate-700">{user?.email}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Municipio</span>
            <span className="font-medium text-slate-700">{user?.municipio || '—'}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">Departamento</span>
            <span className="font-medium text-slate-700">{user?.departamento || '—'}</span>
          </div>
        </div>
      </div>

      {/* Applications */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-slate-800">Mis Postulaciones</h3>
          <Link to="/convocatorias"
            className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
            <Upload size={14} /> Ver convocatorias
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando...</p>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <FileText size={40} className="mx-auto mb-3 text-slate-200" />
            <p className="font-semibold text-slate-600">No tienes postulaciones aún</p>
            <p className="text-sm text-slate-400 mt-1">
              Ve a{' '}
              <Link to="/convocatorias" className="text-blue-600 hover:underline">
                Convocatorias
              </Link>{' '}
              para aplicar a una plaza docente.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900">{app.convocatoriaTitulo}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{app.convocatoriaDepartamento}</p>
                  </div>
                  <StatusBadge status={app.estado} />
                </div>

                {app.puntuacionTotal > 0 && (
                  <div className="mt-4">
                    <ScoreBreakdown scores={app.scores} totalScore={app.puntuacionTotal} />
                  </div>
                )}

                {app.observacionesIa && (
                  <p className="mt-3 text-sm text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <span className="font-medium text-slate-700">Análisis IA: </span>
                    {app.observacionesIa}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    {app.cvOriginalName ? (
                      <span className="flex items-center gap-1 text-emerald-600">
                        <CheckCircle size={12} /> CV subido
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-500">
                        <Upload size={12} /> Sin CV
                      </span>
                    )}
                    {app.puntuacionTotal > 0 && (
                      <span className="flex items-center gap-1 text-blue-600">
                        <BarChart2 size={12} /> {app.puntuacionTotal} pts
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/postulacion/${app.id}`}
                    className="flex items-center gap-1.5 text-sm text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors font-medium"
                  >
                    <Eye size={14} /> Ver / Editar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  return user?.role === 'ADMIN' ? <AdminDashboard /> : <AspiranteDashboard />;
};

export default Dashboard;
