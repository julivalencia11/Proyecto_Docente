import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import UCLogo from './UCLogo';

const Navbar = () => {
  const { user, logout, getDisplayName } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-wine-800 h-16 fixed w-full z-30 flex items-center justify-between px-6 shadow-md">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <UCLogo size={36} />
        <div className="hidden sm:block">
          <span className="font-bold text-white text-sm leading-tight block">
            Universidad de Caldas
          </span>
          <span className="text-wine-300 text-xs">Sistema de Evaluación Docente</span>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm text-wine-200">
            <User size={15} className="text-wine-300" />
            <span className="font-medium text-white">{getDisplayName()}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
              user.role === 'ADMIN'
                ? 'bg-wine-600 text-wine-100'
                : 'bg-wine-200 text-wine-900'
            }`}>
              {user.role === 'ADMIN' ? 'Admin' : 'Aspirante'}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-wine-300 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-wine-700"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
