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

  const refreshUser = async () => {
    try {
      const freshProfile = await authService.getMyProfile();
      if (freshProfile?.id) {
        const stored = authService.getCurrentUser();
        const updated = stored ? { ...stored, user: freshProfile } : freshProfile;
        localStorage.setItem('user', JSON.stringify(updated));
        setUser(updated);
      }
    } catch { /* silent */ }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, completePasswordChange, logout, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
