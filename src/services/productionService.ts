/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { ProductionBatch, QualityControlRecord, MaintenanceLog } from '../types';

export const productionService = {
  getBatches: async () => {
    const res = await api.get('/production-batches');
    return res.data as ProductionBatch[];
  },

  getBatchById: async (id: string) => {
    const list = await productionService.getBatches();
    return list.find(b => b.id === id) || null;
  },

  createBatch: async (data: Partial<ProductionBatch>) => {
    const res = await api.post('/production-batches', data);
    return res.data as ProductionBatch;
  },

  updateBatch: async (id: string, data: Partial<ProductionBatch>) => {
    const res = await api.put(`/production-batches/${id}`, data);
    return res.data as ProductionBatch;
  },

  deleteBatch: async (id: string) => {
    const res = await api.delete(`/production-batches/${id}`);
    return res.data;
  },

  // QC Inspectors
  getQCRecords: async () => {
    const res = await api.get('/qc-records');
    return res.data as QualityControlRecord[];
  },

  createQCRecord: async (data: Partial<QualityControlRecord>) => {
    const res = await api.post('/qc-records', data);
    return res.data as QualityControlRecord;
  },

  // Machine maintenance schedules and breakdown logs
  getMaintenanceLogs: async () => {
    const res = await api.get('/maintenance');
    return res.data as MaintenanceLog[];
  },

  createMaintenanceLog: async (data: Partial<MaintenanceLog>) => {
    const res = await api.post('/maintenance', data);
    return res.data as MaintenanceLog;
  },

  updateMaintenanceLog: async (id: string, data: Partial<MaintenanceLog>) => {
    const res = await api.put(`/maintenance/${id}`, data);
    return res.data as MaintenanceLog;
  },

  deleteMaintenanceLog: async (id: string) => {
    const res = await api.delete(`/maintenance/${id}`);
    return res.data;
  }
};
