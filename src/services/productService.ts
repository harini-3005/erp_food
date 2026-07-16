/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { Product, ProductRecipeItem } from '../types';

export const productService = {
  getAll: async () => {
    const res = await api.get('/products');
    return res.data as Product[];
  },

  getById: async (id: string) => {
    const list = await productService.getAll();
    return list.find(p => p.id === id) || null;
  },

  create: async (data: Partial<Product>) => {
    const res = await api.post('/products', data);
    return res.data as Product;
  },

  update: async (id: string, data: Partial<Product>) => {
    const res = await api.put(`/products/${id}`, data);
    return res.data as Product;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  },

  updateRecipeBOM: async (id: string, recipe: ProductRecipeItem[]) => {
    return await productService.update(id, { recipe });
  }
};
