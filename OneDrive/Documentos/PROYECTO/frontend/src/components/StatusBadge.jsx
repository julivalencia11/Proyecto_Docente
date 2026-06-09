const STATUS_CONFIG = {
  // Application statuses
  ENVIADO:    { label: 'Enviado',      cls: 'bg-blue-100 text-blue-700' },
  EN_PROCESO: { label: 'En Proceso',   cls: 'bg-yellow-100 text-yellow-700' },
  ACEPTADO:   { label: 'Aceptado',     cls: 'bg-green-100 text-green-700' },
  RECHAZADO:  { label: 'Rechazado',    cls: 'bg-red-100 text-red-700' },
  BORRADOR:   { label: 'Borrador',     cls: 'bg-slate-100 text-slate-600' },
  // Convocatoria statuses
  ACTIVA:     { label: 'Activa',       cls: 'bg-green-100 text-green-700' },
  INACTIVA:   { label: 'Inactiva',     cls: 'bg-slate-100 text-slate-600' },
  CERRADA:    { label: 'Cerrada',      cls: 'bg-orange-100 text-orange-700' },
  FINALIZADA: { label: 'Finalizada',   cls: 'bg-blue-100 text-blue-700' },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || { label: status, cls: 'bg-slate-100 text-slate-600' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.cls}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
