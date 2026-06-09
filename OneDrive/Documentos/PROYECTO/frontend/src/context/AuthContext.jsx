import { createContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) setUser(currentUser);
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    // data.user contains: { id, firstName, lastName, email, cedula, role, municipio, departamento, pais }
    setUser(data.user);
    return data;
  };

  const register = async (userData) => {
    await authService.register(userData);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  // Helper: full display name
  const getDisplayName = () => {
    if (!user) return '';
    return user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.name || user.email;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading, getDisplayName }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
