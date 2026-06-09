import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, Loader2 } from 'lucide-react';
import UCLogo from '../components/UCLogo';

// IMPORTANT: defined OUTSIDE to prevent remount on every keystroke
const Field = ({ label, name, type = 'text', required = true, placeholder, value, onChange }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1.5">
      {label} {required && <span className="text-wine-700">*</span>}
    </label>
    <input
      id={name} name={name} type={type}
      required={required} value={value}
      onChange={onChange} placeholder={placeholder}
      className="input-field"
    />
  </div>
);

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const [form, setForm] = useState({
    firstName: '', lastName: '', cedula: '', email: '',
    password: '', confirmPassword: '', telefono: '',
    municipio: '', departamento: '', pais: 'Colombia',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.'); return;
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener mínimo 8 caracteres.'); return;
    }
    try {
      setLoading(true);
      await register(form);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar. Verifica los datos.');
    } finally {
      setLoading(false);
    }
  };

  const f = (name, label, opts = {}) => (
    <Field key={name} label={label} name={name}
      value={form[name]} onChange={handleChange} {...opts} />
  );

  return (
    <div className="min-h-screen bg-wine-50 flex flex-col justify-center py-10 px-4">
      <div className="mx-auto w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-7">
          <UCLogo size={64} variant="dark" className="mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-slate-900">Registro de Aspirante</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sistema de Evaluación Docente — Universidad de Caldas
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-wine-100 p-8">
          {error && (
            <div className="mb-5 bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Personal */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-wine-100" />
                <span className="text-xs font-semibold text-wine-700 uppercase tracking-widest px-2">
                  Información Personal
                </span>
                <div className="h-px flex-1 bg-wine-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {f('firstName',   'Nombres',   { placeholder: 'Ej: Juan Carlos' })}
                {f('lastName',    'Apellidos', { placeholder: 'Ej: Pérez García' })}
                {f('cedula',      'Cédula',    { placeholder: 'Número de identificación' })}
                {f('telefono',    'Teléfono',  { type: 'tel', required: false, placeholder: 'Ej: 300 000 0000' })}
              </div>
            </div>

            {/* Location */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-wine-100" />
                <span className="text-xs font-semibold text-wine-700 uppercase tracking-widest px-2">
                  Lugar de Residencia
                </span>
                <div className="h-px flex-1 bg-wine-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {f('municipio',    'Municipio',    { placeholder: 'Ej: Manizales' })}
                {f('departamento', 'Departamento', { placeholder: 'Ej: Caldas' })}
                {f('pais',         'País',         { placeholder: 'Colombia' })}
              </div>
            </div>

            {/* Account */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-wine-100" />
                <span className="text-xs font-semibold text-wine-700 uppercase tracking-widest px-2">
                  Cuenta de Acceso
                </span>
                <div className="h-px flex-1 bg-wine-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {f('email',           'Correo Electrónico',   { type: 'email',    placeholder: 'correo@ejemplo.com' })}
                <div />
                {f('password',        'Contraseña',           { type: 'password', placeholder: 'Mínimo 8 caracteres' })}
                {f('confirmPassword', 'Confirmar Contraseña', { type: 'password', placeholder: 'Repite tu contraseña' })}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white bg-wine-800 hover:bg-wine-900 focus:ring-2 focus:ring-wine-600 focus:ring-offset-2 transition-colors disabled:opacity-50">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-slate-100 pt-5">
            <Link to="/login" className="text-sm font-medium text-wine-700 hover:text-wine-900">
              ¿Ya tienes cuenta? Inicia sesión aquí
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          © {new Date().getFullYear()} Universidad de Caldas — Manizales, Colombia
        </p>
      </div>
    </div>
  );
};

export default Register;
