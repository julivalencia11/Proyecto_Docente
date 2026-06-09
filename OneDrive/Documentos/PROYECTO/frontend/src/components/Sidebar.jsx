import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, FileText, TrendingUp } from 'lucide-react';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  const adminLinks = [
    { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/convocatorias', icon: FileText,         label: 'Convocatorias' },
    { to: '/aspirantes',    icon: Users,            label: 'Aspirantes' },
    { to: '/ranking',       icon: TrendingUp,       label: 'Ranking' },
  ];

  const aspiranteLinks = [
    { to: '/dashboard',     icon: LayoutDashboard, label: 'Mi Panel' },
    { to: '/convocatorias', icon: FileText,         label: 'Convocatorias' },
  ];

  const links = user?.role === 'ADMIN' ? adminLinks : aspiranteLinks;

  return (
    <aside className="w-64 fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-wine-100 p-4 flex flex-col">
      {/* Role badge */}
      <div className="mb-5 px-2">
        <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full ${
          user?.role === 'ADMIN'
            ? 'bg-wine-100 text-wine-800'
            : 'bg-wine-50 text-wine-700 border border-wine-200'
        }`}>
          {user?.role === 'ADMIN' ? 'Administrador' : 'Aspirante'}
        </span>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-wine-800 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-wine-50 hover:text-wine-800'
              }`
            }
          >
            <link.icon size={17} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-wine-100 pt-4 px-2">
        <p className="text-xs text-slate-400 text-center leading-relaxed">
          © {new Date().getFullYear()} Universidad de Caldas
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
