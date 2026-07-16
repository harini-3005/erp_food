/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { Customer } from '../types';

export const customerService = {
  getAll: async () => {
    const res = await api.get('/customers');
    return res.data as Customer[];
  },

  getById: async (id: string) => {
    const list = await customerService.getAll();
    return list.find(c => c.id === id) || null;
  },

  create: async (data: Partial<Customer>) => {
    const res = await api.post('/customers', data);
    return res.data as Customer;
  },

  update: async (id: string, data: Partial<Customer>) => {
    const res = await api.put(`/customers/${id}`, data);
    return res.data as Customer;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/customers/${id}`);
    return res.data;
  },

  adjustBalance: async (id: string, diff: number) => {
    const cust = await customerService.getById(id);
    if (!cust) throw new Error('Customer not found');
    return await customerService.update(id, {
      outstandingBalance: Math.max(0, cust.outstandingBalance + diff)
    });
  }
};
