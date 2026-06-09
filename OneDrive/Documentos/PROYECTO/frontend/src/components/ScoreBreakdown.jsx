const CATEGORIES = [
  { key: 'experiencia',   label: 'Experiencia Docente',  max: 30, color: 'bg-blue-500' },
  { key: 'formacion',     label: 'Formación Académica',  max: 30, color: 'bg-violet-500' },
  { key: 'produccion',    label: 'Producción Académica', max: 25, color: 'bg-emerald-500' },
  { key: 'ponencias',     label: 'Ponencias',            max: 20, color: 'bg-amber-500' },
  { key: 'investigacion', label: 'Investigación',        max: 25, color: 'bg-rose-500' },
  { key: 'premios',       label: 'Premios',              max: 20, color: 'bg-sky-500' },
];

const ScoreBreakdown = ({ scores, totalScore }) => {
  if (!scores) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-semibold text-slate-800">Desglose de Puntaje</h3>
        <div className="text-right">
          <span className="text-2xl font-bold text-blue-600">{totalScore ?? 0}</span>
          <span className="text-slate-400 text-sm ml-1">/ 150 pts</span>
        </div>
      </div>

      <div className="space-y-3">
        {CATEGORIES.map(({ key, label, max, color }) => {
          const value = scores[key] ?? 0;
          const pct = Math.min((value / max) * 100, 100);
          return (
            <div key={key}>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span className="font-medium">{label}</span>
                <span className={value >= max ? 'text-emerald-600 font-semibold' : ''}>
                  {value} / {max} pts
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {totalScore > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="w-full bg-slate-100 rounded-full h-3">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-700"
              style={{ width: `${Math.min((totalScore / 150) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1 text-right">
            {Math.round((totalScore / 150) * 100)}% del puntaje máximo
          </p>
        </div>
      )}
    </div>
  );
};

export default ScoreBreakdown;
