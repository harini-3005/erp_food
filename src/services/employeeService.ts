/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { Employee } from '../types';

export const employeeService = {
  getAll: async () => {
    const res = await api.get('/employees');
    return res.data as Employee[];
  },

  getById: async (id: string) => {
    const list = await employeeService.getAll();
    return list.find(e => e.id === id) || null;
  },

  create: async (data: Partial<Employee>) => {
    const res = await api.post('/employees', data);
    return res.data as Employee;
  },

  update: async (id: string, data: Partial<Employee>) => {
    const res = await api.put(`/employees/${id}`, data);
    return res.data as Employee;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/employees/${id}`);
    return res.data;
  },

  assignShift: async (id: string, shift: Employee['shift']) => {
    return await employeeService.update(id, { shift });
  },

  updateStatus: async (id: string, status: Employee['status']) => {
    return await employeeService.update(id, { status });
  }
};
