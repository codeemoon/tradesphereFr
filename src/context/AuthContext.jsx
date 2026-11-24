import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [loading] = useState(false);

  const login = async (userNameOrEmail, password) => {
    const data = await authService.login(userNameOrEmail, password);
    if (!data.mustChangePassword) {
      setUser(data);
    }
    return data;
  };

  const completePasswordChange = async (payload) => {
    const data = await authService.changePassword(payload);
    setUser(data);
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, completePasswordChange, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
