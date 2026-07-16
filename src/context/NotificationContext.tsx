/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { NotificationAlert } from '../types';
import { api } from '../services/api';

interface NotificationContextType {
  notifications: NotificationAlert[];
  unreadCount: number;
  showToast: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  toast: { open: boolean; message: string; type: 'success' | 'error' | 'warning' | 'info' } | null;
  closeToast: () => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationAlert[]>([]);
  const [toast, setToast] = useState<{ open: boolean; message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds to catch stock warning additions
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setToast({ open: true, message, type });
  };

  const closeToast = () => {
    if (toast) {
      setToast({ ...toast, open: false });
    }
  };

  const markAsRead = async (id: string) => {
    const alerts: NotificationAlert[] = JSON.parse(localStorage.getItem('food_erp_notifications') || '[]');
    const index = alerts.findIndex(a => a.id === id);
    if (index !== -1) {
      alerts[index].read = true;
      localStorage.setItem('food_erp_notifications', JSON.stringify(alerts));
      setNotifications(alerts);
    }
  };

  const markAllAsRead = async () => {
    const alerts: NotificationAlert[] = JSON.parse(localStorage.getItem('food_erp_notifications') || '[]');
    const updated = alerts.map(a => ({ ...a, read: true }));
    localStorage.setItem('food_erp_notifications', JSON.stringify(updated));
    setNotifications(updated);
    showToast('All alerts marked as read', 'success');
  };

  const deleteNotification = async (id: string) => {
    await api.delete(`/notifications/${id}`);
    await fetchNotifications();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        showToast,
        toast,
        closeToast,
        markAsRead,
        markAllAsRead,
        deleteNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
