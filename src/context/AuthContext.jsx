import { createContext, useState } from 'react';
import { loginUser, logoutUser, registerUser } from '../services/authService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('authUser');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });
  const loading = false;

  const login = async (values) => {
    const response = await loginUser(values);
    const { token, user: loggedUser } = response.data;
    localStorage.setItem('authToken', token);
    localStorage.setItem('authUser', JSON.stringify(loggedUser));
    setUser(loggedUser);
    return loggedUser;
  };

  const register = async (values) => {
    const response = await registerUser(values);
    return response.data;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.warn('Logout no completado', error);
    }
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
