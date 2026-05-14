import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  token: string;
  email: string;
  role: 'student' | 'supervisor' | 'admin';
  userId: number;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('sps_user');
    if (saved) setUser(JSON.parse(saved));
    const savedMode = localStorage.getItem('sps_dark_mode');
    if (savedMode !== null) setDarkMode(savedMode === 'true');
  }, []);

  const login = (userData: User) => {
    localStorage.setItem('sps_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('sps_user');
    setUser(null);
  };

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('sps_dark_mode', String(next));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, darkMode, toggleDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};