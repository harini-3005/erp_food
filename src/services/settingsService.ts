/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { api, logAudit } from './api';

export const settingsService = {
  getCompanyInfo: async () => {
    return {
      name: 'Organic Harvest Foods Private Limited',
      fssaiLicense: '10022022000123',
      gstin: '27AAAAA5555A5Z5',
      pan: 'AAAAA5555A',
      registeredAddress: 'Building B, Industrial Food Park, Phase 2, Mumbai - 400072, MH, India',
      factoryAddress: 'Plot 12, Agro Food-Zone, Midc, Ranjangaon, Pune - 412220, MH, India',
      email: 'operations@organicharvest.com',
      phone: '+91 22 28471200',
      website: 'www.organicharvestfoods.com'
    };
  },

  getFactoryConfig: async () => {
    return {
      name: 'Ranjangaon Baking Unit 1',
      zones: 'Dry Store, Liquid Zone, Cold Storage',
      assemblyLines: 'Mixer Line 1, Tunnel Oven B, Packaging Line A',
      safetyOfficer: 'Dr. Ramesh Patil'
    };
  },

  getUserProfile: async () => {
    return {
      name: 'Super User / System Admin',
      email: 'admin@organicharvest.com',
      role: 'Admin'
    };
  },

  updateCompanyInfo: async (data: any) => {
    logAudit('Update Company Info', 'Settings', 'Updated company registration metadata');
    return data;
  },

  updateFactoryConfig: async (data: any) => {
    logAudit('Update Factory Config', 'Settings', 'Modified plant zone and safety metadata');
    return data;
  },

  updateUserProfile: async (data: any) => {
    logAudit('Update User Profile', 'Settings', 'Rotated active user bio metadata');
    return data;
  },

  getSystemMetadata: async () => {
    return {
      departments: ['Administration', 'Production', 'Inventory', 'Quality Control', 'Sales', 'Purchase', 'Human Resources', 'Maintenance'],
      warehouses: [
        { id: 'WH-A', name: 'Warehouse A (Dry Goods)', description: 'Flour, Sugar, packaging cardboard' },
        { id: 'WH-B', name: 'Warehouse B (Liquid/Oils)', description: 'Refined oils, liquid flavor containers' },
        { id: 'WH-C', name: 'Warehouse C (Cold Storage)', description: 'Dairy, heat-sensitive compounds, preservatives' },
        { id: 'WH-D', name: 'Warehouse D (Packaging)', description: 'Cartons, seals, plastic packets' }
      ],
      machines: [
        { id: 'MAC-MIX-01', name: 'Industrial Mixer Unit A', capacity: '1000 kg/hr', status: 'Active' },
        { id: 'MAC-OVN-02', name: 'Tunnel Oven B Range', capacity: '2000 units/hr', status: 'Active' },
        { id: 'MAC-FFS-03', name: 'Automatic Form-Fill-Seal Pack Line', capacity: '3000 bags/hr', status: 'Active' }
      ],
      taxSlabs: [0, 5, 12, 18, 28],
      units: ['kg', 'g', 'liters', 'ml', 'pieces', 'bags', 'barrels', 'cartons'],
      roles: ['Admin', 'Production Manager', 'Inventory Manager', 'Purchase Manager', 'Sales Manager', 'HR', 'Supervisor', 'Operator'],
      permissions: {
        'Admin': ['all_read', 'all_write', 'all_delete'],
        'Production Manager': ['production_write', 'production_read', 'qc_write', 'inventory_read'],
        'Inventory Manager': ['inventory_write', 'inventory_read', 'raw_materials_write', 'suppliers_read'],
        'Purchase Manager': ['orders_write', 'suppliers_write', 'suppliers_read', 'inventory_read'],
        'Sales Manager': ['orders_write', 'customers_write', 'customers_read', 'products_read'],
        'HR': ['employees_write', 'employees_read'],
        'Supervisor': ['production_write', 'production_read', 'inventory_read'],
        'Operator': ['production_read']
      }
    };
  },

  backupDatabase: async () => {
    logAudit('Backup Database', 'Settings', 'Triggered full backup of ERP state');
    return {
      success: true,
      backupId: 'BK-' + Math.floor(100000 + Math.random() * 900000),
      backupUrl: '#',
      timestamp: new Date().toISOString(),
      size: '142 KB'
    };
  },

  restoreDatabase: async () => {
    logAudit('Restore Database', 'Settings', 'Restored database from previous backup snapshot');
    return { success: true };
  }
};
