import { createContext, useContext, useEffect, useState } from 'react';
import * as api from './auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    api.me().then(setUser, () => setUser(null));
  }, []);

  const login = async (email, password) => {
    const loggedIn = await api.login(email, password);
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (data) => {
    const created = await api.register(data);
    setUser(created);
    return created;
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
