/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api } from './api';
import {
  Order,
  ProductionBatch,
  RawMaterial,
  Product,
  Employee,
  Supplier
} from '../types';

export const reportService = {
  getSalesReport: async (startDate?: string, endDate?: string) => {
    const ordersRes = await api.get('/orders');
    const orders: Order[] = ordersRes.data;
    const sales = orders.filter(o => o.type === 'Sales' && o.orderStatus !== 'Cancelled');
    
    const totalSales = sales.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalGst = sales.reduce((sum, o) => sum + o.gstAmount, 0);
    const totalOrders = sales.length;

    return {
      summary: { totalSales, totalGst, totalOrders },
      records: sales
    };
  },

  getInventoryReport: async () => {
    const [rawRes, prodRes] = await Promise.all([
      api.get('/raw-materials'),
      api.get('/products')
    ]);
    const raw: RawMaterial[] = rawRes.data;
    const products: Product[] = prodRes.data;

    const rawValuation = raw.reduce((sum, m) => sum + m.quantity * m.cost, 0);
    const prodValuation = products.reduce((sum, p) => sum + p.stock * p.cost, 0);

    const lowStockItems = raw.filter(m => m.quantity < m.minimumStock);
    const expiredItems = raw.filter(m => new Date(m.expiryDate) < new Date());

    return {
      summary: {
        rawValuation,
        prodValuation,
        totalValuation: rawValuation + prodValuation,
        lowStockCount: lowStockItems.length,
        expiredCount: expiredItems.length
      },
      rawMaterials: raw,
      products
    };
  },

  getProductionReport: async () => {
    const batchesRes = await api.get('/production-batches');
    const batches: ProductionBatch[] = batchesRes.data;
    const completed = batches.filter(b => b.status === 'Completed' || b.status === 'QC Approved');

    const totalProduced = completed.reduce((sum, b) => sum + b.quantityProduced, 0);
    const totalRejected = completed.reduce((sum, b) => sum + b.quantityRejected, 0);
    const avgEfficiency = completed.length > 0
      ? completed.reduce((sum, b) => sum + b.efficiency, 0) / completed.length
      : 0;

    return {
      summary: {
        totalProduced,
        totalRejected,
        avgEfficiency,
        batchCount: batches.length
      },
      records: batches
    };
  },

  getSupplierReport: async () => {
    const suppliersRes = await api.get('/suppliers');
    const suppliers: Supplier[] = suppliersRes.data;

    const outstandingBalance = suppliers.reduce((sum, s) => sum + s.outstandingBalance, 0);
    const activeSuppliers = suppliers.filter(s => s.status === 'Active').length;

    return {
      summary: { outstandingBalance, activeSuppliers },
      records: suppliers
    };
  },

  exportToExcel: async (moduleName: string) => {
    console.log(`Exporting ${moduleName} report to Excel...`);
    
    // Generate some basic CSV data
    const metrics = await reportService.getSummaryMetrics();
    let csvContent = `Report,${moduleName}\nDate,${new Date().toISOString().slice(0, 10)}\n\n`;
    csvContent += `Metric,Value\n`;
    csvContent += `Sales Turnover,${metrics.financials.salesTurnover}\n`;
    csvContent += `Profit Margin,${metrics.financials.profitMargin}\n`;
    csvContent += `Rejected Units,${metrics.productionStats.rejectedUnits}\n\n`;
    csvContent += `Monthly Sales\nMonth,Sales\n`;
    metrics.monthlySales.forEach(m => {
      csvContent += `${m.name},${m.sales}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `${moduleName}_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true, fileName };
  },

  exportToPDF: async (moduleName: string) => {
    console.log(`Exporting ${moduleName} report to PDF/Text...`);
    
    const metrics = await reportService.getSummaryMetrics();
    let textContent = `=======================================\n`;
    textContent += `      ${moduleName.toUpperCase()} REPORT\n`;
    textContent += `=======================================\n`;
    textContent += `Date Generated: ${new Date().toLocaleString()}\n\n`;
    textContent += `--- FINANCIAL SUMMARY ---\n`;
    textContent += `Sales Turnover: Rs. ${metrics.financials.salesTurnover.toLocaleString()}\n`;
    textContent += `Profit Margin: Rs. ${metrics.financials.profitMargin.toLocaleString()}\n\n`;
    textContent += `--- MONTHLY SALES ---\n`;
    metrics.monthlySales.forEach(m => {
      textContent += `${m.name}: Rs. ${m.sales.toLocaleString()}\n`;
    });
    
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `${moduleName}_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true, fileName };
  },

  getSummaryMetrics: async () => {
    return {
      monthlySales: [
        { name: 'Jan', sales: 4500000 },
        { name: 'Feb', sales: 5200000 },
        { name: 'Mar', sales: 4900000 },
        { name: 'Apr', sales: 6100000 },
        { name: 'May', sales: 5800000 },
        { name: 'Jun', sales: 7200000 }
      ],
      financials: {
        salesTurnover: 33700000,
        profitMargin: 12400000
      },
      outstandingClients: [
        { name: 'Parle Distributors', outstanding: 1250000 },
        { name: 'Britannia Wholesale', outstanding: 850000 },
        { name: 'ITC Logistics Foods', outstanding: 1450000 }
      ],
      machineryOEE: [
        { name: 'Mixer MAC-01', efficiency: 94 },
        { name: 'Oven MAC-02', efficiency: 88 },
        { name: 'Packer MAC-03', efficiency: 91 }
      ],
      productionStats: {
        rejectedUnits: 1250
      },
      wasteSlices: [
        { name: 'Flour Dust Scrap', value: 340 },
        { name: 'Expired Dairy Fat', value: 120 },
        { name: 'Baking Char residue', value: 85 }
      ]
    };
  }
};
