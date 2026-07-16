/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'Admin'
  | 'Production Manager'
  | 'Inventory Manager'
  | 'Purchase Manager'
  | 'Sales Manager'
  | 'HR'
  | 'Supervisor'
  | 'Operator';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
}

export interface Employee {
  id: string; // Employee ID
  name: string;
  photo?: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  phone: string;
  email: string;
  department: string;
  designation: string;
  shift: 'Day' | 'Night' | 'Evening' | 'Rotational';
  salary: number;
  joiningDate: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface Supplier {
  id: string; // Supplier ID
  company: string;
  gst: string;
  pan: string;
  address: string;
  phone: string;
  email: string;
  contactPerson: string;
  paymentTerms: string; // e.g., Net 30, Net 15
  outstandingBalance: number;
  rating: number; // 1-5 stars
  status: 'Active' | 'Inactive';
}

export interface RawMaterial {
  id: string; // Material ID
  name: string;
  category: string;
  quantity: number;
  unit: string; // e.g., kg, liters, bags
  cost: number;
  batch: string;
  expiryDate: string;
  warehouse: string;
  minimumStock: number;
  maximumStock: number;
  supplierId: string;
  supplierName: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expired' | 'Damaged';
}

export interface InventoryMovement {
  id: string;
  materialIdOrProductId: string;
  name: string;
  type: 'Inward' | 'Outward' | 'Transfer' | 'Damaged' | 'Adjustment';
  quantity: number;
  unit: string;
  date: string;
  warehouseFrom?: string;
  warehouseTo?: string;
  performedBy: string;
  remarks?: string;
}

export interface ProductRecipeItem {
  materialId: string;
  name: string;
  quantityNeeded: number;
  unit: string;
}

export interface Product {
  id: string; // Product ID
  sku: string;
  name: string;
  description: string;
  category: string;
  price: number; // Selling Price
  cost: number; // Production Cost
  weight: number; // Weight in kg/g
  barcode: string;
  stock: number;
  gst: number; // GST percentage
  mrp: number; // Maximum Retail Price
  recipe: ProductRecipeItem[]; // Recipe/BOM (Bill of Materials)
  imageUrl?: string;
  status: 'Active' | 'Inactive';
}

export interface ProductionBatch {
  id: string; // Batch Number
  productId: string;
  productName: string;
  recipeId: string;
  date: string;
  operatorId: string;
  operatorName: string;
  supervisorId: string;
  supervisorName: string;
  machineId: string;
  machineName: string;
  quantityPlanned: number;
  quantityProduced: number;
  quantityRejected: number;
  efficiency: number; // Percentage
  wasteTracking: {
    materialId: string;
    materialName: string;
    wasteQuantity: number;
    unit: string;
    reason: string;
  }[];
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'QC Failed' | 'QC Approved' | 'Cancelled';
}

export interface QualityControlRecord {
  id: string; // Inspection Record ID
  batchId: string;
  productName: string;
  inspectionDate: string;
  inspectorName: string;
  parameters: {
    name: string;
    value: string;
    status: 'Pass' | 'Fail';
  }[];
  status: 'Approved' | 'Rejected' | 'Pending Decision';
  labReportUrl?: string;
  remarks?: string;
}

export interface Customer {
  id: string; // Customer ID
  name: string;
  email: string;
  phone: string;
  gst: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  outstandingBalance: number;
  outstandingAmount?: number;
  creditLimit: number;
  status: 'Active' | 'Inactive';
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  gst: number;
  subtotal: number;
}

export interface Order {
  id: string; // Order ID
  type: 'Sales' | 'Purchase';
  customerId?: string; // for Sales Orders
  customerName?: string;
  supplierId?: string; // for Purchase Orders
  supplierName?: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  gstAmount: number;
  shippingAmount: number;
  shippingCharges?: number;
  totalAmount: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Partially Paid' | 'Refunded';
  orderStatus: 'Draft' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Pending';
  deliveryStatus: 'Pending' | 'In Transit' | 'Delivered' | 'Returned';
  invoiceUrl?: string;
}

export interface MaintenanceLog {
  id: string;
  machineName: string;
  type: 'Routine' | 'Breakdown' | 'Calibration';
  scheduledDate: string;
  completedDate?: string;
  technician: string;
  cost: number;
  details: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string; // e.g., Create, Update, Delete, Login
  module: string; // e.g., Employee, Order, Production
  details: string;
}

export interface NotificationAlert {
  id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  read: boolean;
  module?: string;
}

export interface InventoryValuation {
  rawValuation: number;
  productValuation: number;
  totalValuation: number;
  totalRawItems: number;
  totalProducts: number;
}

export type StockMovement = InventoryMovement;
