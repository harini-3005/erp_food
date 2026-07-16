/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import {
  ProductionBatch,
  Order,
  RawMaterial,
  Product,
  MaintenanceLog,
  NotificationAlert
} from '../types';

export const dashboardService = {
  getKPIs: async () => {
    // Fetch data asynchronously from our standard simulated endpoints
    const [batchesRes, ordersRes, rawRes, prodRes, maintRes, notRes] = await Promise.all([
      api.get('/production-batches'),
      api.get('/orders'),
      api.get('/raw-materials'),
      api.get('/products'),
      api.get('/maintenance'),
      api.get('/notifications')
    ]);

    const batches: ProductionBatch[] = batchesRes.data;
    const orders: Order[] = ordersRes.data;
    const rawMaterials: RawMaterial[] = rawRes.data;
    const products: Product[] = prodRes.data;
    const maintenance: MaintenanceLog[] = maintRes.data;
    const alerts: NotificationAlert[] = notRes.data;

    const todayStr = '2026-07-07'; // Match standard mock timeline anchor

    // 1. Production today
    const productionToday = batches
      .filter(b => b.date === todayStr && b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.quantityProduced, 0);

    // 2. Production monthly
    const productionMonthly = batches
      .filter(b => b.date.startsWith('2026-07') && b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.quantityProduced, 0);

    // 3. Sales revenue
    const salesOrders = orders.filter(o => o.type === 'Sales');
    const revenue = salesOrders
      .filter(o => o.orderStatus !== 'Cancelled' && o.paymentStatus !== 'Refunded')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    // 4. Pending Orders (both Sales and Purchase orders still active)
    const pendingOrdersCount = orders.filter(
      o => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled'
    ).length;

    // 5. Today's Dispatched Orders
    const todayDispatched = orders.filter(
      o => o.type === 'Sales' && o.date === todayStr && o.deliveryStatus === 'In Transit'
    ).length;

    // 6. Inventory Valuation (Sum of Raw materials + Products)
    const rawValuation = rawMaterials.reduce((sum, m) => sum + m.quantity * m.cost, 0);
    const prodValuation = products.reduce((sum, p) => sum + p.stock * p.cost, 0);
    const totalInventoryValue = rawValuation + prodValuation;

    // 7. Low Stock count
    const lowStockCount = rawMaterials.filter(
      m => m.quantity < m.minimumStock || m.status === 'Low Stock'
    ).length;

    // 8. Production Efficiency (average of completed batches in July)
    const completedBatches = batches.filter(
      b => b.status === 'Completed' || b.status === 'QC Approved'
    );
    const productionEfficiency = completedBatches.length > 0
      ? completedBatches.reduce((sum, b) => sum + b.efficiency, 0) / completedBatches.length
      : 85; // baseline fallback

    // 9. Waste tracking percentage (ratio of total waste volume to total planned production)
    const totalPlanned = completedBatches.reduce((sum, b) => sum + b.quantityPlanned, 0);
    const totalRejected = completedBatches.reduce((sum, b) => sum + b.quantityRejected, 0);
    const wastePercentage = totalPlanned > 0
      ? (totalRejected / totalPlanned) * 100
      : 1.2;

    return {
      productionToday,
      productionMonthly,
      revenue,
      pendingOrdersCount,
      todayDispatched,
      totalInventoryValue,
      lowStockCount,
      productionEfficiency,
      wastePercentage
    };
  },

  getAnalyticsData: async () => {
    // 1. Monthly Sales Chart data
    const salesMonthly = [
      { name: 'Jan', sales: 120000 },
      { name: 'Feb', sales: 150000 },
      { name: 'Mar', sales: 180000 },
      { name: 'Apr', sales: 160000 },
      { name: 'May', sales: 210000 },
      { name: 'Jun', sales: 250000 },
      { name: 'Jul', sales: 358300 } // Calculated value from order summaries
    ];

    // 2. Inventory Overview: Categories breakdown
    const [rawRes, prodRes] = await Promise.all([
      api.get('/raw-materials'),
      api.get('/products')
    ]);
    const raw: RawMaterial[] = rawRes.data;
    const products: Product[] = prodRes.data;

    const inventoryCategories = [
      { name: 'Raw Ingredients', value: raw.filter(m => m.category === 'Ingredients').reduce((sum, m) => sum + m.quantity * m.cost, 0) },
      { name: 'Finished Goods', value: products.reduce((sum, p) => sum + p.stock * p.cost, 0) },
      { name: 'Packaging', value: raw.filter(m => m.category === 'Packaging Materials').reduce((sum, m) => sum + m.quantity * m.cost, 0) },
      { name: 'Additives/Colors', value: raw.filter(m => m.category === 'Additives & Flavors').reduce((sum, m) => sum + m.quantity * m.cost, 0) }
    ];

    // 3. Production Trend (last 7 days)
    const productionTrend = [
      { date: '07-01', planned: 10000, actual: 9950 },
      { date: '07-02', planned: 8000, actual: 7850 },
      { date: '07-03', planned: 5000, actual: 4950 },
      { date: '07-04', planned: 12000, actual: 11900 },
      { date: '07-05', planned: 7000, actual: 6800 },
      { date: '07-06', planned: 5000, actual: 4890 },
      { date: '07-07', planned: 8000, actual: 0 } // In progress
    ];

    // 4. Order Status Distribution
    const ordersRes = await api.get('/orders');
    const orders: Order[] = ordersRes.data;
    const confirmed = orders.filter(o => o.orderStatus === 'Confirmed').length;
    const processing = orders.filter(o => o.orderStatus === 'Processing').length;
    const delivered = orders.filter(o => o.orderStatus === 'Delivered').length;
    const cancelled = orders.filter(o => o.orderStatus === 'Cancelled').length;

    const orderStatuses = [
      { name: 'Confirmed', value: confirmed || 1 },
      { name: 'Processing', value: processing || 1 },
      { name: 'Delivered', value: delivered || 2 },
      { name: 'Cancelled', value: cancelled || 0 }
    ];

    return {
      salesMonthly,
      inventoryCategories,
      productionTrend,
      orderStatuses
    };
  }
};
