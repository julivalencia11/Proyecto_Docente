import { useState, useContext } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, Loader2, CheckCircle } from 'lucide-react';
import UCLogo from '../components/UCLogo';

const Login = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login } = useContext(AuthContext);
  const navigate  = useNavigate();
  const location  = useLocation();
  const registered = location.state?.registered;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Credenciales inválidas. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-wine-800 flex-col justify-center items-center p-12 relative overflow-hidden">
        {/* Background circles */}
        <div className="absolute top-[-80px] left-[-80px] w-80 h-80 bg-wine-700 rounded-full opacity-40" />
        <div className="absolute bottom-[-60px] right-[-60px] w-72 h-72 bg-wine-900 rounded-full opacity-50" />
        <div className="absolute top-1/2 right-[-40px] w-48 h-48 bg-wine-600 rounded-full opacity-30" />

        <div className="relative z-10 text-center text-white max-w-sm">
          <UCLogo size={100} className="mx-auto mb-6 drop-shadow-xl" />
          <h1 className="text-3xl font-bold mb-1 tracking-wide">Universidad de Caldas</h1>
          <p className="text-wine-300 text-xs uppercase tracking-widest mb-5">Manizales, Colombia · Est. 1943</p>

          {/* Formal introduction */}
          <p className="text-wine-100 text-sm leading-relaxed text-left border-l-2 border-wine-500 pl-4 mb-7">
            Bienvenido/a al proceso de vinculación docente de la Universidad de Caldas.
            Aquí podrá registrar su hoja de vida, participar en las convocatorias vigentes
            y hacer seguimiento a su postulación de forma ágil, segura y transparente.
          </p>

          <div className="space-y-4 text-left">
            {[
              { titulo: 'Formación académica', desc: 'Título de posgrado (especialización, maestría o doctorado) en el área de la convocatoria.' },
              { titulo: 'Experiencia docente', desc: 'Mínimo un año de experiencia en educación superior o en el sector profesional correspondiente.' },
              { titulo: 'Producción académica', desc: 'Publicaciones, ponencias o proyectos de investigación avalados por instituciones reconocidas.' },
            ].map((r) => (
              <div key={r.titulo} className="flex gap-3">
                <CheckCircle size={16} className="text-wine-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-white text-sm font-semibold">{r.titulo}</p>
                  <p className="text-wine-200 text-xs leading-relaxed">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center items-center bg-wine-50 p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <UCLogo size={64} variant="dark" className="mx-auto mb-3" />
            <h1 className="text-xl font-bold text-wine-800">Universidad de Caldas</h1>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Iniciar Sesión</h2>
            <p className="text-sm text-slate-500 mt-1">Sistema de Evaluación Docente</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-wine-100 p-8">
            {registered && (
              <div className="mb-5 flex items-center gap-2 bg-emerald-50 text-emerald-700 p-3 rounded-lg text-sm border border-emerald-200">
                <CheckCircle size={16} /> ¡Cuenta creada! Ya puedes iniciar sesión.
              </div>
            )}
            {error && (
              <div className="mb-5 bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200">
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Correo Electrónico
                </label>
                <input
                  type="email" required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Contraseña
                </label>
                <input
                  type="password" required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white bg-wine-800 hover:bg-wine-900 focus:ring-2 focus:ring-wine-600 focus:ring-offset-2 transition-colors disabled:opacity-50">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
                {loading ? 'Ingresando...' : 'Ingresar'}
              </button>
            </form>

            <div className="mt-6 text-center border-t border-slate-100 pt-5">
              <Link to="/register" className="text-sm font-medium text-wine-700 hover:text-wine-900">
                ¿No tienes cuenta? Regístrate aquí
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            © {new Date().getFullYear()} Universidad de Caldas — Manizales, Colombia
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
