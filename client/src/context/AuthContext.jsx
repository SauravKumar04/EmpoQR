import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api.js';
const AuthContext = createContext();
export function AuthProvider({ children }) { const [user, setUser] = useState(null); const [loading, setLoading] = useState(true); useEffect(() => { authApi.me().then(({ user }) => setUser(user)).catch(() => setUser(null)).finally(() => setLoading(false)); }, []); const login = async (data) => { const result = await authApi.login(data); setUser(result.user); }; const logout = async () => { await authApi.logout(); setUser(null); }; return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>; }
export const useAuth = () => useContext(AuthContext);
