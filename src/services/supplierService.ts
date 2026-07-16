/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { Supplier } from '../types';

export const supplierService = {
  getAll: async () => {
    const res = await api.get('/suppliers');
    return res.data as Supplier[];
  },

  getById: async (id: string) => {
    const list = await supplierService.getAll();
    return list.find(s => s.id === id) || null;
  },

  create: async (data: Partial<Supplier>) => {
    const res = await api.post('/suppliers', data);
    return res.data as Supplier;
  },

  update: async (id: string, data: Partial<Supplier>) => {
    const res = await api.put(`/suppliers/${id}`, data);
    return res.data as Supplier;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/suppliers/${id}`);
    return res.data;
  },

  updateBalance: async (id: string, adjustment: number) => {
    const sup = await supplierService.getById(id);
    if (!sup) throw new Error('Supplier not found');
    return await supplierService.update(id, {
      outstandingBalance: Math.max(0, sup.outstandingBalance + adjustment)
    });
  }
};
