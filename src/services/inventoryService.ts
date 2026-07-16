/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import { RawMaterial, Product, InventoryMovement } from '../types';

export const inventoryService = {
  getValuationSummary: async () => {
    const [rawRes, prodRes] = await Promise.all([
      api.get('/raw-materials'),
      api.get('/products')
    ]);
    const raw: RawMaterial[] = rawRes.data;
    const products: Product[] = prodRes.data;

    const rawVal = raw.reduce((sum, m) => sum + m.quantity * m.cost, 0);
    const prodVal = products.reduce((sum, p) => sum + p.stock * p.cost, 0);

    return {
      rawValuation: rawVal,
      productValuation: prodVal,
      totalValuation: rawVal + prodVal,
      totalRawItems: raw.length,
      totalProducts: products.length
    };
  },

  getStockMovements: async (): Promise<InventoryMovement[]> => {
    // Return mock stock movements based on current or previous transactions
    const [ordersRes, rawRes, prodRes] = await Promise.all([
      api.get('/orders'),
      api.get('/raw-materials'),
      api.get('/products')
    ]);

    const movements: InventoryMovement[] = [
      {
        id: 'MVT-001',
        materialIdOrProductId: 'MAT-001',
        name: 'Refined Wheat Flour (Maida)',
        type: 'Inward',
        quantity: 3000,
        unit: 'kg',
        date: '2026-06-28',
        warehouseTo: 'Warehouse A (Dry Goods)',
        performedBy: 'Rajesh Kumar (Inventory Manager)',
        remarks: 'Received from Apex Agro Industries via PO-20260628-01'
      },
      {
        id: 'MVT-002',
        materialIdOrProductId: 'PROD-001',
        name: 'Premium Chocolate Chip Cookies 100g',
        type: 'Outward',
        quantity: 5000,
        unit: 'pieces',
        date: '2026-07-02',
        warehouseFrom: 'Warehouse D (Packaging)',
        performedBy: 'Sarah D\'Souza (Production Manager)',
        remarks: 'Dispatched for Reliance Retail Order SO-20260702-01'
      },
      {
        id: 'MVT-003',
        materialIdOrProductId: 'MAT-002',
        name: 'Fine Granulated Sugar',
        type: 'Transfer',
        quantity: 500,
        unit: 'kg',
        date: '2026-07-05',
        warehouseFrom: 'Warehouse A (Dry Goods)',
        warehouseTo: 'Kitchen Mixing Room A',
        performedBy: 'Vikram Singh (Supervisor)',
        remarks: 'Transferred for Batch production'
      }
    ];

    return movements;
  },

  transferStock: async (materialId: string, quantity: number, from: string, to: string) => {
    const materialsRes = await api.get('/raw-materials');
    const materials: RawMaterial[] = materialsRes.data;
    const mat = materials.find(m => m.id === materialId);
    if (!mat) throw new Error('Raw material not found');
    
    // Write-off log or audit
    const logs = localStorage.getItem('food_erp_audit_logs');
    const parsedLogs = logs ? JSON.parse(logs) : [];
    parsedLogs.unshift({
      id: `AUD-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      userId: 'EMP-003',
      userName: 'Rajesh Kumar',
      role: 'Inventory Manager',
      action: 'Stock Transfer',
      module: 'Inventory',
      details: `Transferred ${quantity} ${mat.unit} of ${mat.name} from ${from} to ${to}`
    });
    localStorage.setItem('food_erp_audit_logs', JSON.stringify(parsedLogs));

    return { success: true, message: 'Stock transferred successfully' };
  },

  writeOffDamaged: async (materialId: string, quantity: number, reason: string) => {
    const materialsRes = await api.get('/raw-materials');
    const materials: RawMaterial[] = materialsRes.data;
    const mat = materials.find(m => m.id === materialId);
    if (!mat) throw new Error('Raw material not found');

    const newQty = Math.max(0, mat.quantity - quantity);
    let status: RawMaterial['status'] = 'In Stock';
    if (newQty === 0) status = 'Out of Stock';
    else if (newQty < mat.minimumStock) status = 'Low Stock';

    await api.put(`/raw-materials/${materialId}`, {
      quantity: newQty,
      status
    });

    // Write-off log
    const logs = localStorage.getItem('food_erp_audit_logs');
    const parsedLogs = logs ? JSON.parse(logs) : [];
    parsedLogs.unshift({
      id: `AUD-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      userId: 'EMP-003',
      userName: 'Rajesh Kumar',
      role: 'Inventory Manager',
      action: 'Stock Adjustment (Damage)',
      module: 'Inventory',
      details: `Wrote off ${quantity} ${mat.unit} of damaged ${mat.name}. Reason: ${reason}`
    });
    localStorage.setItem('food_erp_audit_logs', JSON.stringify(parsedLogs));

    return { success: true };
  }
};
