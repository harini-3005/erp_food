/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { RawMaterial } from '../types';

export const rawMaterialService = {
  getAll: async () => {
    const res = await api.get('/raw-materials');
    return res.data as RawMaterial[];
  },

  getById: async (id: string) => {
    const list = await rawMaterialService.getAll();
    return list.find(m => m.id === id) || null;
  },

  create: async (data: Partial<RawMaterial>) => {
    const res = await api.post('/raw-materials', data);
    return res.data as RawMaterial;
  },

  update: async (id: string, data: Partial<RawMaterial>) => {
    const res = await api.put(`/raw-materials/${id}`, data);
    return res.data as RawMaterial;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/raw-materials/${id}`);
    return res.data;
  },

  adjustQuantity: async (id: string, diff: number) => {
    const mat = await rawMaterialService.getById(id);
    if (!mat) throw new Error('Raw material not found');
    const newQty = Math.max(0, mat.quantity + diff);
    let status: RawMaterial['status'] = 'In Stock';
    if (newQty === 0) status = 'Out of Stock';
    else if (newQty < mat.minimumStock) status = 'Low Stock';
    
    return await rawMaterialService.update(id, { quantity: newQty, status });
  }
};
