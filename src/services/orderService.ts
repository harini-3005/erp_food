/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { Order } from '../types';

export const orderService = {
  getAll: async () => {
    const res = await api.get('/orders');
    return res.data as Order[];
  },

  getById: async (id: string) => {
    const list = await orderService.getAll();
    return list.find(o => o.id === id) || null;
  },

  create: async (data: Partial<Order>) => {
    const res = await api.post('/orders', data);
    return res.data as Order;
  },

  update: async (id: string, data: Partial<Order>) => {
    const res = await api.put(`/orders/${id}`, data);
    return res.data as Order;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/orders/${id}`);
    return res.data;
  },

  updateStatuses: async (id: string, orderStatus: Order['orderStatus'], paymentStatus: Order['paymentStatus']) => {
    return await orderService.update(id, { orderStatus, paymentStatus });
  }
};
