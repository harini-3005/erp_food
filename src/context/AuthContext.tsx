/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthState, User, UserRole } from '../types';
import { authService } from '../services/authService';
import { getLoggedUser, setLoggedUser } from '../services/api';

interface AuthContextType {
  state: AuthState;
  login: (credentials: any) => Promise<User>;
  logout: () => Promise<void>;
  updateUserRole: (role: UserRole) => void; // For demo/testing roles easily!
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null,
    loading: true
  });

  useEffect(() => {
    // Check local storage for existing session
    const user = getLoggedUser();
    const token = localStorage.getItem('food_erp_auth_token');
    
    if (user && token) {
      setState({
        isAuthenticated: true,
        user,
        token,
        loading: false
      });
    } else {
      setState({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false
      });
    }
  }, []);

  const login = async (credentials: any) => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      const data = await authService.login(credentials);
      setState({
        isAuthenticated: true,
        user: data.user,
        token: data.token,
        loading: false
      });
      return data.user;
    } catch (err) {
      setState(prev => ({ ...prev, loading: false }));
      throw err;
    }
  };

  const logout = async () => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout service failed, clearing local state', err);
    } finally {
      setLoggedUser(null);
      setState({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false
      });
    }
  };

  const updateUserRole = (role: UserRole) => {
    if (state.user) {
      const updatedUser = { ...state.user, role };
      setLoggedUser(updatedUser);
      setState(prev => ({
        ...prev,
        user: updatedUser
      }));
    }
  };

  return (
    <AuthContext.Provider value={{ state, login, logout, updateUserRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
