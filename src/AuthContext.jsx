import { createContext, useContext, useEffect, useState } from 'react';
import * as api from './auth';
import * as account from './account';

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

  const changePhone = async (phone) => {
    const updated = await account.changePhone(phone);
    setUser(updated);
    return updated;
  };

  // the server already cleared the cookie
  const changeEmail = async (currentPassword, email) => {
    await account.changeEmail(currentPassword, email);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, changePhone, changeEmail }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
