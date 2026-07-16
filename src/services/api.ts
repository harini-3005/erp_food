/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Employee,
  Supplier,
  RawMaterial,
  Product,
  ProductionBatch,
  QualityControlRecord,
  Customer,
  Order,
  MaintenanceLog,
  AuditLog,
  NotificationAlert,
  User,
  UserRole
} from '../types';

// Helper to delay response to simulate network latency
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// INITIAL SEED DATA
const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-001',
    name: 'Aniket Sharma',
    gender: 'Male',
    dob: '1985-05-12',
    phone: '+91 98765 43210',
    email: 'aniket.sharma@fooderp.com',
    department: 'Administration',
    designation: 'General Manager',
    shift: 'Day',
    salary: 120000,
    joiningDate: '2020-01-15',
    status: 'Active',
    address: 'Sector 62, Noida, UP',
    emergencyContact: { name: 'Sunita Sharma', relationship: 'Spouse', phone: '+91 98765 43211' }
  },
  {
    id: 'EMP-002',
    name: 'Sarah D\'Souza',
    gender: 'Female',
    dob: '1990-08-22',
    phone: '+91 91234 56789',
    email: 'sarah.dsouza@fooderp.com',
    department: 'Production',
    designation: 'Production Manager',
    shift: 'Day',
    salary: 85000,
    joiningDate: '2021-03-10',
    status: 'Active',
    address: 'Bandra West, Mumbai, MH',
    emergencyContact: { name: 'Michael D\'Souza', relationship: 'Father', phone: '+91 91234 56780' }
  },
  {
    id: 'EMP-003',
    name: 'Rajesh Kumar',
    gender: 'Male',
    dob: '1988-11-04',
    phone: '+91 99887 76655',
    email: 'rajesh.kumar@fooderp.com',
    department: 'Inventory',
    designation: 'Inventory Manager',
    shift: 'Day',
    salary: 75000,
    joiningDate: '2021-06-01',
    status: 'Active',
    address: 'Indiranagar, Bengaluru, KA',
    emergencyContact: { name: 'Geeta Devi', relationship: 'Mother', phone: '+91 99887 76650' }
  },
  {
    id: 'EMP-004',
    name: 'Vikram Singh',
    gender: 'Male',
    dob: '1992-04-15',
    phone: '+91 95432 10987',
    email: 'vikram.singh@fooderp.com',
    department: 'Production',
    designation: 'Shift Supervisor',
    shift: 'Night',
    salary: 50000,
    joiningDate: '2022-02-18',
    status: 'Active',
    address: 'Salt Lake, Kolkata, WB',
    emergencyContact: { name: 'Karan Singh', relationship: 'Brother', phone: '+91 95432 10980' }
  },
  {
    id: 'EMP-005',
    name: 'Meera Nair',
    gender: 'Female',
    dob: '1994-09-30',
    phone: '+91 88776 65544',
    email: 'meera.nair@fooderp.com',
    department: 'Quality Control',
    designation: 'QC Officer',
    shift: 'Evening',
    salary: 55000,
    joiningDate: '2022-07-05',
    status: 'Active',
    address: 'Adyar, Chennai, TN',
    emergencyContact: { name: 'Gopal Nair', relationship: 'Spouse', phone: '+91 88776 65540' }
  },
  {
    id: 'EMP-006',
    name: 'Suresh Patil',
    gender: 'Male',
    dob: '1991-02-14',
    phone: '+91 77665 54433',
    email: 'suresh.patil@fooderp.com',
    department: 'Production',
    designation: 'Machine Operator',
    shift: 'Rotational',
    salary: 35000,
    joiningDate: '2023-01-10',
    status: 'Active',
    address: 'Hadapsar, Pune, MH',
    emergencyContact: { name: 'Varsha Patil', relationship: 'Spouse', phone: '+91 77665 54430' }
  }
];

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'SUP-001',
    company: 'Apex Agro Industries',
    gst: '07AAAAA1111A1Z1',
    pan: 'AAAAA1111A',
    address: 'GIDC Industrial Estate, Anand, Gujarat',
    phone: '+91 2692 245001',
    email: 'orders@apexagro.com',
    contactPerson: 'Jayesh Patel',
    paymentTerms: 'Net 30',
    outstandingBalance: 125000,
    rating: 4.5,
    status: 'Active'
  },
  {
    id: 'SUP-002',
    company: 'Saraswati Sweeteners Ltd',
    gst: '09BBBBB2222B2Z2',
    pan: 'BBBBB2222B',
    address: 'Sugar Mill Road, Muzaffarnagar, UP',
    phone: '+91 131 262002',
    email: 'sales@saraswatisugar.com',
    contactPerson: 'Raman Khanna',
    paymentTerms: 'Net 15',
    outstandingBalance: 85000,
    rating: 4.2,
    status: 'Active'
  },
  {
    id: 'SUP-003',
    company: 'Global Packaging Solutions',
    gst: '27CCCCC3333C3Z3',
    pan: 'CCCCC3333C',
    address: 'Chakan Industrial Area, Pune, MH',
    phone: '+91 2135 255003',
    email: 'packaging@globalpack.co.in',
    contactPerson: 'Milind Soni',
    paymentTerms: 'Net 45',
    outstandingBalance: 45000,
    rating: 4.0,
    status: 'Active'
  },
  {
    id: 'SUP-004',
    company: 'Universal Flavors & Colors',
    gst: '33DDDDD4444D4Z4',
    pan: 'DDDDD4444D',
    address: 'SIPCOT Complex, Hosur, Tamil Nadu',
    phone: '+91 4344 277004',
    email: 'support@universalflavors.com',
    contactPerson: 'S. Raghavan',
    paymentTerms: 'Advance',
    outstandingBalance: 0,
    rating: 4.8,
    status: 'Active'
  }
];

const INITIAL_RAW_MATERIALS: RawMaterial[] = [
  {
    id: 'MAT-001',
    name: 'Refined Wheat Flour (Maida)',
    category: 'Ingredients',
    quantity: 15400,
    unit: 'kg',
    cost: 32,
    batch: 'FL-20260601',
    expiryDate: '2026-12-01',
    warehouse: 'Warehouse A (Dry Goods)',
    minimumStock: 5000,
    maximumStock: 30000,
    supplierId: 'SUP-001',
    supplierName: 'Apex Agro Industries',
    status: 'In Stock'
  },
  {
    id: 'MAT-002',
    name: 'Fine Granulated Sugar',
    category: 'Ingredients',
    quantity: 3200,
    unit: 'kg',
    cost: 41,
    batch: 'SG-20260610',
    expiryDate: '2027-06-10',
    warehouse: 'Warehouse A (Dry Goods)',
    minimumStock: 4000, // Trigger Low Stock
    maximumStock: 20000,
    supplierId: 'SUP-002',
    supplierName: 'Saraswati Sweeteners Ltd',
    status: 'Low Stock'
  },
  {
    id: 'MAT-003',
    name: 'Refined Palm Oil',
    category: 'Ingredients',
    quantity: 8500,
    unit: 'liters',
    cost: 110,
    batch: 'OL-20260520',
    expiryDate: '2026-11-20',
    warehouse: 'Warehouse B (Liquid/Oils)',
    minimumStock: 3000,
    maximumStock: 15000,
    supplierId: 'SUP-001',
    supplierName: 'Apex Agro Industries',
    status: 'In Stock'
  },
  {
    id: 'MAT-004',
    name: 'Chocolate Flavor Compound',
    category: 'Additives & Flavors',
    quantity: 450,
    unit: 'kg',
    cost: 450,
    batch: 'CH-20260415',
    expiryDate: '2027-04-15',
    warehouse: 'Warehouse C (Cold Storage)',
    minimumStock: 200,
    maximumStock: 1000,
    supplierId: 'SUP-004',
    supplierName: 'Universal Flavors & Colors',
    status: 'In Stock'
  },
  {
    id: 'MAT-005',
    name: 'Printed Carton Boxes (12x Pack)',
    category: 'Packaging Materials',
    quantity: 12000,
    unit: 'pieces',
    cost: 8,
    batch: 'PB-20260528',
    expiryDate: '2028-05-28',
    warehouse: 'Warehouse D (Packaging)',
    minimumStock: 3000,
    maximumStock: 50000,
    supplierId: 'SUP-003',
    supplierName: 'Global Packaging Solutions',
    status: 'In Stock'
  },
  {
    id: 'MAT-006',
    name: 'Preservative Sodium Benzoate',
    category: 'Additives & Flavors',
    quantity: 80,
    unit: 'kg',
    cost: 180,
    batch: 'SB-20260301',
    expiryDate: '2026-09-01',
    warehouse: 'Warehouse C (Cold Storage)',
    minimumStock: 100, // Trigger Low Stock
    maximumStock: 500,
    supplierId: 'SUP-004',
    supplierName: 'Universal Flavors & Colors',
    status: 'Low Stock'
  }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'PROD-001',
    sku: 'SKU-CHOC-CHIP-100G',
    name: 'Premium Chocolate Chip Cookies 100g',
    description: 'Crispy oven-baked cookies loaded with rich chocolate chips.',
    category: 'Bakery Products',
    price: 35,
    cost: 18.5,
    weight: 0.1, // 100g
    barcode: '8901234567890',
    stock: 24500,
    gst: 18,
    mrp: 40,
    status: 'Active',
    recipe: [
      { materialId: 'MAT-001', name: 'Refined Wheat Flour (Maida)', quantityNeeded: 0.05, unit: 'kg' }, // 50g
      { materialId: 'MAT-002', name: 'Fine Granulated Sugar', quantityNeeded: 0.02, unit: 'kg' }, // 20g
      { materialId: 'MAT-003', name: 'Refined Palm Oil', quantityNeeded: 0.015, unit: 'liters' }, // 15ml
      { materialId: 'MAT-004', name: 'Chocolate Flavor Compound', quantityNeeded: 0.01, unit: 'kg' }, // 10g
      { materialId: 'MAT-005', name: 'Printed Carton Boxes (12x Pack)', quantityNeeded: 0.083, unit: 'pieces' } // 1/12th box
    ],
    imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=300'
  },
  {
    id: 'PROD-002',
    sku: 'SKU-BUTTER-BIS-200G',
    name: 'Classic Butter Biscuits 200g',
    description: 'Rich melt-in-the-mouth salted butter shortbread biscuits.',
    category: 'Bakery Products',
    price: 65,
    cost: 32.0,
    weight: 0.2, // 200g
    barcode: '8901234567891',
    stock: 18200,
    gst: 18,
    mrp: 75,
    status: 'Active',
    recipe: [
      { materialId: 'MAT-001', name: 'Refined Wheat Flour (Maida)', quantityNeeded: 0.12, unit: 'kg' }, // 120g
      { materialId: 'MAT-002', name: 'Fine Granulated Sugar', quantityNeeded: 0.04, unit: 'kg' }, // 40g
      { materialId: 'MAT-003', name: 'Refined Palm Oil', quantityNeeded: 0.03, unit: 'liters' }, // 30ml
      { materialId: 'MAT-005', name: 'Printed Carton Boxes (12x Pack)', quantityNeeded: 0.083, unit: 'pieces' }
    ],
    imageUrl: 'https://images.unsplash.com/photo-1558961313-ef34986e6b65?auto=format&fit=crop&q=80&w=300'
  }
];

const INITIAL_PRODUCTION_BATCHES: ProductionBatch[] = [
  {
    id: 'BAT-20260701-01',
    productId: 'PROD-001',
    productName: 'Premium Chocolate Chip Cookies 100g',
    recipeId: 'PROD-001-BOM',
    date: '2026-07-01',
    operatorId: 'EMP-006',
    operatorName: 'Suresh Patil',
    supervisorId: 'EMP-004',
    supervisorName: 'Vikram Singh',
    machineId: 'MAC-MIX-01',
    machineName: 'Industrial Mixer Unit A',
    quantityPlanned: 10000,
    quantityProduced: 9950,
    quantityRejected: 50,
    efficiency: 99.5,
    status: 'Completed',
    wasteTracking: [
      {
        materialId: 'MAT-001',
        materialName: 'Refined Wheat Flour (Maida)',
        wasteQuantity: 5,
        unit: 'kg',
        reason: 'Sillage during packaging transfer'
      }
    ]
  },
  {
    id: 'BAT-20260706-01',
    productId: 'PROD-002',
    productName: 'Classic Butter Biscuits 200g',
    recipeId: 'PROD-002-BOM',
    date: '2026-07-06',
    operatorId: 'EMP-006',
    operatorName: 'Suresh Patil',
    supervisorId: 'EMP-004',
    supervisorName: 'Vikram Singh',
    machineId: 'MAC-OVN-02',
    machineName: 'Tunnel Oven B Range',
    quantityPlanned: 5000,
    quantityProduced: 4890,
    quantityRejected: 110,
    efficiency: 97.8,
    status: 'QC Approved',
    wasteTracking: [
      {
        materialId: 'MAT-002',
        materialName: 'Fine Granulated Sugar',
        wasteQuantity: 2,
        unit: 'kg',
        reason: 'Over-caramelization during trial run'
      }
    ]
  },
  {
    id: 'BAT-20260707-01',
    productId: 'PROD-001',
    productName: 'Premium Chocolate Chip Cookies 100g',
    recipeId: 'PROD-001-BOM',
    date: '2026-07-07',
    operatorId: 'EMP-006',
    operatorName: 'Suresh Patil',
    supervisorId: 'EMP-004',
    supervisorName: 'Vikram Singh',
    machineId: 'MAC-MIX-01',
    machineName: 'Industrial Mixer Unit A',
    quantityPlanned: 8000,
    quantityProduced: 0,
    quantityRejected: 0,
    efficiency: 0,
    status: 'In Progress',
    wasteTracking: []
  }
];

const INITIAL_QC_RECORDS: QualityControlRecord[] = [
  {
    id: 'QC-20260701-01',
    batchId: 'BAT-20260701-01',
    productName: 'Premium Chocolate Chip Cookies 100g',
    inspectionDate: '2026-07-01',
    inspectorName: 'Meera Nair',
    parameters: [
      { name: 'Moisture Level (<3%)', value: '2.4%', status: 'Pass' },
      { name: 'Weight Consistency (100g ± 2g)', value: '100.1g avg', status: 'Pass' },
      { name: 'Fecal Coliform / Pathogens', value: 'Negative', status: 'Pass' },
      { name: 'Appearance and Bite-test', value: 'Golden brown, crispy', status: 'Pass' }
    ],
    status: 'Approved',
    remarks: 'Perfect batch. High crunch index.'
  },
  {
    id: 'QC-20260706-01',
    batchId: 'BAT-20260706-01',
    productName: 'Classic Butter Biscuits 200g',
    inspectionDate: '2026-07-06',
    inspectorName: 'Meera Nair',
    parameters: [
      { name: 'Moisture Level (<3%)', value: '2.8%', status: 'Pass' },
      { name: 'Weight Consistency (200g ± 4g)', value: '198.5g avg', status: 'Pass' },
      { name: 'Pathogen Culture (24h)', value: 'Negative', status: 'Pass' },
      { name: 'Butter Fat Percentage (>=12%)', value: '14.1%', status: 'Pass' }
    ],
    status: 'Approved',
    remarks: 'Approved for distribution.'
  }
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CUST-001',
    name: 'Reliance Retail Markets',
    email: 'b2b.procurement@reliance.com',
    phone: '+91 22 44770011',
    gst: '27AAAAA5555A5Z5',
    address: 'Ghansoli, Navi Mumbai, Maharashtra',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pincode: '400701',
    outstandingBalance: 452000,
    creditLimit: 1000000,
    status: 'Active'
  },
  {
    id: 'CUST-002',
    name: 'D-Mart Superstores',
    email: 'vendor.connect@dmart.com',
    phone: '+91 22 30440011',
    gst: '27BBBBB6666B6Z6',
    address: 'Powai, Mumbai, MH',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pincode: '400076',
    outstandingBalance: 285000,
    creditLimit: 800000,
    status: 'Active'
  },
  {
    id: 'CUST-003',
    name: 'Big Bazaar Franchise',
    email: 'finance@bigbazaarcatering.com',
    phone: '+91 80 40551122',
    gst: '29CCCCC7777C7Z7',
    address: 'MG Road, Bengaluru, KA',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    pincode: '560001',
    outstandingBalance: 120000,
    creditLimit: 500000,
    status: 'Active'
  },
  {
    id: 'CUST-004',
    name: 'Foodhall Gourmet Retail',
    email: 'orders@foodhallindia.com',
    phone: '+91 11 41552233',
    gst: '07DDDDD8888D8Z8',
    address: 'Vasant Kunj, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    pincode: '110070',
    outstandingBalance: 0,
    creditLimit: 300000,
    status: 'Active'
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'SO-20260702-01',
    type: 'Sales',
    customerId: 'CUST-001',
    customerName: 'Reliance Retail Markets',
    date: '2026-07-02',
    subtotal: 175000,
    discount: 5000,
    gstAmount: 30600,
    shippingAmount: 2500,
    totalAmount: 203100,
    paymentStatus: 'Partially Paid',
    orderStatus: 'Processing',
    deliveryStatus: 'In Transit',
    items: [
      { productId: 'PROD-001', name: 'Premium Chocolate Chip Cookies 100g', quantity: 5000, price: 35, gst: 18, subtotal: 175000 }
    ],
    invoiceUrl: '#'
  },
  {
    id: 'SO-20260705-01',
    type: 'Sales',
    customerId: 'CUST-002',
    customerName: 'D-Mart Superstores',
    date: '2026-07-05',
    subtotal: 130000,
    discount: 0,
    gstAmount: 23400,
    shippingAmount: 1800,
    totalAmount: 155200,
    paymentStatus: 'Paid',
    orderStatus: 'Delivered',
    deliveryStatus: 'Delivered',
    items: [
      { productId: 'PROD-002', name: 'Classic Butter Biscuits 200g', quantity: 2000, price: 65, gst: 18, subtotal: 130000 }
    ],
    invoiceUrl: '#'
  },
  {
    id: 'PO-20260628-01',
    type: 'Purchase',
    supplierId: 'SUP-001',
    supplierName: 'Apex Agro Industries',
    date: '2026-06-28',
    subtotal: 96000,
    discount: 0,
    gstAmount: 4800,
    shippingAmount: 1200,
    totalAmount: 102000,
    paymentStatus: 'Paid',
    orderStatus: 'Delivered',
    deliveryStatus: 'Delivered',
    items: [
      { productId: 'MAT-001', name: 'Refined Wheat Flour (Maida)', quantity: 3000, price: 32, gst: 5, subtotal: 96000 }
    ],
    invoiceUrl: '#'
  },
  {
    id: 'PO-20260706-01',
    type: 'Purchase',
    supplierId: 'SUP-002',
    supplierName: 'Saraswati Sweeteners Ltd',
    date: '2026-07-06',
    subtotal: 82000,
    discount: 2000,
    gstAmount: 4000,
    shippingAmount: 1500,
    totalAmount: 85500,
    paymentStatus: 'Unpaid',
    orderStatus: 'Confirmed',
    deliveryStatus: 'Pending',
    items: [
      { productId: 'MAT-002', name: 'Fine Granulated Sugar', quantity: 2000, price: 41, gst: 5, subtotal: 82000 }
    ],
    invoiceUrl: '#'
  }
];

const INITIAL_MAINTENANCE_LOGS: MaintenanceLog[] = [
  {
    id: 'MNT-001',
    machineName: 'Tunnel Oven B Range',
    type: 'Calibration',
    scheduledDate: '2026-07-03',
    completedDate: '2026-07-03',
    technician: 'Metrocal Calibration Services',
    cost: 15000,
    details: 'Thermostat calibration and thermal probe alignment.',
    status: 'Completed'
  },
  {
    id: 'MNT-002',
    machineName: 'Industrial Mixer Unit A',
    type: 'Routine',
    scheduledDate: '2026-07-08',
    technician: 'Suresh Patil (Internal Operator)',
    cost: 1200,
    details: 'Drive belt lubrication, bearing tightness check, motor stator debris cleaning.',
    status: 'Scheduled'
  },
  {
    id: 'MNT-003',
    machineName: 'Automatic Form-Fill-Seal Packaging Line',
    type: 'Breakdown',
    scheduledDate: '2026-07-05',
    completedDate: '2026-07-06',
    technician: 'Bosch Packaging Engineers',
    cost: 45000,
    details: 'Pneumatic piston replacement in sealing assembly. Reconfigured heating element.',
    status: 'Completed'
  }
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AUD-001',
    timestamp: '2026-07-07T08:00:15-07:00',
    userId: 'EMP-001',
    userName: 'Aniket Sharma',
    role: 'Admin',
    action: 'Login',
    module: 'Authentication',
    details: 'User logged in successfully from IP 192.168.1.44.'
  },
  {
    id: 'AUD-002',
    timestamp: '2026-07-07T08:15:30-07:00',
    userId: 'EMP-003',
    userName: 'Rajesh Kumar',
    role: 'Inventory Manager',
    action: 'Update Stock',
    module: 'Inventory',
    details: 'Modified Refined Wheat Flour (Maida) quantity after regular physical verification count.'
  }
];

const INITIAL_NOTIFICATIONS: NotificationAlert[] = [
  {
    id: 'NOT-001',
    timestamp: '2026-07-07T08:10:00-07:00',
    type: 'warning',
    title: 'Low Stock Alert',
    message: 'Fine Granulated Sugar stock is currently at 3,200 kg, which is below the safe threshold of 4,000 kg.',
    read: false,
    module: 'Inventory'
  },
  {
    id: 'NOT-002',
    timestamp: '2026-07-07T07:30:00-07:00',
    type: 'info',
    title: 'Upcoming Machine Maintenance',
    message: 'Routine maintenance of Industrial Mixer Unit A is scheduled for tomorrow (2026-07-08).',
    read: false,
    module: 'Maintenance'
  }
];

// UTILITY TO FETCH OR INITIALIZE STATE FROM LOCALSTORAGE
const getStorageItem = <T>(key: string, initial: T): T => {
  const data = localStorage.getItem(`food_erp_${key}`);
  if (!data) {
    localStorage.setItem(`food_erp_${key}`, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const setStorageItem = <T>(key: string, data: T): void => {
  localStorage.setItem(`food_erp_${key}`, JSON.stringify(data));
};

// INITIALIZE THE DB
export const initializeDB = () => {
  getStorageItem('employees', INITIAL_EMPLOYEES);
  getStorageItem('suppliers', INITIAL_SUPPLIERS);
  getStorageItem('raw_materials', INITIAL_RAW_MATERIALS);
  getStorageItem('products', INITIAL_PRODUCTS);
  getStorageItem('production_batches', INITIAL_PRODUCTION_BATCHES);
  getStorageItem('qc_records', INITIAL_QC_RECORDS);
  getStorageItem('customers', INITIAL_CUSTOMERS);
  getStorageItem('orders', INITIAL_ORDERS);
  getStorageItem('maintenance_logs', INITIAL_MAINTENANCE_LOGS);
  getStorageItem('audit_logs', INITIAL_AUDIT_LOGS);
  getStorageItem('notifications', INITIAL_NOTIFICATIONS);
  getStorageItem('auth_token', 'mock-jwt-token-xyz');
  getStorageItem('auth_user', {
    id: 'EMP-001',
    email: 'aniket.sharma@fooderp.com',
    name: 'Aniket Sharma',
    role: 'Admin'
  });
};

initializeDB();

// LOGGED IN USER MANAGER
export const getLoggedUser = (): User | null => {
  const user = localStorage.getItem('food_erp_auth_user');
  return user ? JSON.parse(user) : null;
};

export const setLoggedUser = (user: User | null) => {
  if (user) {
    localStorage.setItem('food_erp_auth_user', JSON.stringify(user));
    localStorage.setItem('food_erp_auth_token', 'mock-jwt-token-xyz');
  } else {
    localStorage.removeItem('food_erp_auth_user');
    localStorage.removeItem('food_erp_auth_token');
  }
};

// AUDIT LOG LOGGER
export const logAudit = (action: string, module: string, details: string) => {
  const logs = getStorageItem<AuditLog[]>('audit_logs', INITIAL_AUDIT_LOGS);
  const user = getLoggedUser() || { id: 'EMP-001', name: 'Aniket Sharma', role: 'Admin' as UserRole };
  const newLog: AuditLog = {
    id: `AUD-${Date.now().toString().slice(-6)}`,
    timestamp: new Date().toISOString(),
    userId: user.id,
    userName: user.name,
    role: user.role,
    action,
    module,
    details
  };
  logs.unshift(newLog);
  setStorageItem('audit_logs', logs);
};

// SIMULATED AXIOS API REPLACEMENT INTERFACE
const mockApi = {
  get: async (url: string): Promise<any> => {
    await delay();
    
    // Auth route check
    if (url === '/auth/me') {
      const user = getLoggedUser();
      if (!user) throw new Error('Unauthorized');
      return { data: user };
    }

    // Employees
    if (url === '/employees') {
      return { data: getStorageItem<Employee[]>('employees', INITIAL_EMPLOYEES) };
    }

    // Suppliers
    if (url === '/suppliers') {
      return { data: getStorageItem<Supplier[]>('suppliers', INITIAL_SUPPLIERS) };
    }

    // Raw Materials
    if (url === '/raw-materials') {
      return { data: getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS) };
    }

    // Products
    if (url === '/products') {
      return { data: getStorageItem<Product[]>('products', INITIAL_PRODUCTS) };
    }

    // Production Batches
    if (url === '/production-batches') {
      return { data: getStorageItem<ProductionBatch[]>('production_batches', INITIAL_PRODUCTION_BATCHES) };
    }

    // QC Records
    if (url === '/qc-records') {
      return { data: getStorageItem<QualityControlRecord[]>('qc_records', INITIAL_QC_RECORDS) };
    }

    // Customers
    if (url === '/customers') {
      return { data: getStorageItem<Customer[]>('customers', INITIAL_CUSTOMERS) };
    }

    // Orders
    if (url === '/orders') {
      return { data: getStorageItem<Order[]>('orders', INITIAL_ORDERS) };
    }

    // Maintenance
    if (url === '/maintenance') {
      return { data: getStorageItem<MaintenanceLog[]>('maintenance_logs', INITIAL_MAINTENANCE_LOGS) };
    }

    // Audit logs
    if (url === '/audit-logs') {
      return { data: getStorageItem<AuditLog[]>('audit_logs', INITIAL_AUDIT_LOGS) };
    }

    // Notifications
    if (url === '/notifications') {
      return { data: getStorageItem<NotificationAlert[]>('notifications', INITIAL_NOTIFICATIONS) };
    }

    throw new Error(`Endpoint not found: ${url}`);
  },

  post: async (url: string, data: any): Promise<any> => {
    await delay();

    if (url === '/auth/login') {
      const { email, password } = data;
      // Accept any password, check email
      const employees = getStorageItem<Employee[]>('employees', INITIAL_EMPLOYEES);
      const matchedEmp = employees.find(e => e.email.toLowerCase() === email.toLowerCase());
      
      let matchedUser: User;
      if (matchedEmp) {
        matchedUser = {
          id: matchedEmp.id,
          email: matchedEmp.email,
          name: matchedEmp.name,
          role: matchedEmp.designation === 'General Manager' ? 'Admin' : (matchedEmp.designation as UserRole)
        };
      } else {
        // Fallback for default login
        matchedUser = {
          id: 'EMP-001',
          email: email || 'aniket.sharma@fooderp.com',
          name: 'Aniket Sharma',
          role: 'Admin'
        };
      }
      setLoggedUser(matchedUser);
      logAudit('Login', 'Authentication', `Logged in using email: ${email}`);
      return { data: { token: 'mock-jwt-token-xyz', user: matchedUser } };
    }

    if (url === '/auth/logout') {
      logAudit('Logout', 'Authentication', 'Logged out of the system');
      setLoggedUser(null);
      return { data: { success: true } };
    }

    // CREATE OPERATIONS
    if (url === '/employees') {
      const employees = getStorageItem<Employee[]>('employees', INITIAL_EMPLOYEES);
      const newEmp = {
        ...data,
        id: data.id || `EMP-${(employees.length + 1).toString().padStart(3, '0')}`
      };
      employees.push(newEmp);
      setStorageItem('employees', employees);
      logAudit('Create Employee', 'Employees', `Added employee ${newEmp.name} (${newEmp.id})`);
      return { data: newEmp };
    }

    if (url === '/suppliers') {
      const suppliers = getStorageItem<Supplier[]>('suppliers', INITIAL_SUPPLIERS);
      const newSup = {
        ...data,
        id: data.id || `SUP-${(suppliers.length + 1).toString().padStart(3, '0')}`,
        outstandingBalance: Number(data.outstandingBalance || 0),
        rating: Number(data.rating || 5)
      };
      suppliers.push(newSup);
      setStorageItem('suppliers', suppliers);
      logAudit('Create Supplier', 'Suppliers', `Added supplier ${newSup.company} (${newSup.id})`);
      return { data: newSup };
    }

    if (url === '/raw-materials') {
      const materials = getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS);
      const newMat = {
        ...data,
        id: data.id || `MAT-${(materials.length + 1).toString().padStart(3, '0')}`,
        quantity: Number(data.quantity || 0),
        cost: Number(data.cost || 0),
        minimumStock: Number(data.minimumStock || 100),
        maximumStock: Number(data.maximumStock || 1000)
      };
      materials.push(newMat);
      setStorageItem('raw_materials', materials);
      logAudit('Create Raw Material', 'RawMaterials', `Added raw material ${newMat.name} (${newMat.id})`);
      return { data: newMat };
    }

    if (url === '/products') {
      const products = getStorageItem<Product[]>('products', INITIAL_PRODUCTS);
      const newProd = {
        ...data,
        id: data.id || `PROD-${(products.length + 1).toString().padStart(3, '0')}`,
        price: Number(data.price || 0),
        cost: Number(data.cost || 0),
        weight: Number(data.weight || 0),
        stock: Number(data.stock || 0),
        gst: Number(data.gst || 18),
        mrp: Number(data.mrp || 0),
        recipe: data.recipe || []
      };
      products.push(newProd);
      setStorageItem('products', products);
      logAudit('Create Product', 'Products', `Added product ${newProd.name} (${newProd.id})`);
      return { data: newProd };
    }

    if (url === '/production-batches') {
      const batches = getStorageItem<ProductionBatch[]>('production_batches', INITIAL_PRODUCTION_BATCHES);
      const newBatch = {
        ...data,
        id: data.id || `BAT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(batches.length + 1).toString().padStart(2, '0')}`,
        quantityPlanned: Number(data.quantityPlanned || 0),
        quantityProduced: Number(data.quantityProduced || 0),
        quantityRejected: Number(data.quantityRejected || 0),
        efficiency: Number(data.efficiency || 0),
        wasteTracking: data.wasteTracking || []
      };
      batches.push(newBatch);
      setStorageItem('production_batches', batches);

      // Trigger automatic inventory deductions on batch start if Recipe exists
      if (newBatch.status === 'In Progress' || newBatch.status === 'Completed') {
        const products = getStorageItem<Product[]>('products', INITIAL_PRODUCTS);
        const product = products.find(p => p.id === newBatch.productId);
        if (product && product.recipe) {
          const rawMaterials = getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS);
          const mult = newBatch.quantityPlanned;
          let changed = false;
          product.recipe.forEach(recipeItem => {
            const mat = rawMaterials.find(m => m.id === recipeItem.materialId);
            if (mat) {
              const qtyDeducted = recipeItem.quantityNeeded * mult;
              mat.quantity = Math.max(0, mat.quantity - qtyDeducted);
              if (mat.quantity < mat.minimumStock) {
                mat.status = 'Low Stock';
                // Trigger notification!
                const alerts = getStorageItem<NotificationAlert[]>('notifications', INITIAL_NOTIFICATIONS);
                alerts.unshift({
                  id: `NOT-${Date.now().toString().slice(-6)}`,
                  timestamp: new Date().toISOString(),
                  type: 'warning',
                  title: 'Low Stock Auto-Alert',
                  message: `${mat.name} is low on stock (${mat.quantity.toFixed(1)} ${mat.unit} remaining, min safe is ${mat.minimumStock} ${mat.unit}).`,
                  read: false,
                  module: 'Inventory'
                });
                setStorageItem('notifications', alerts);
              }
              changed = true;
            }
          });
          if (changed) {
            setStorageItem('raw_materials', rawMaterials);
          }
        }
      }

      logAudit('Create Production Batch', 'Production', `Created production batch ${newBatch.id} for ${newBatch.productName}`);
      return { data: newBatch };
    }

    if (url === '/qc-records') {
      const records = getStorageItem<QualityControlRecord[]>('qc_records', INITIAL_QC_RECORDS);
      const newRecord = {
        ...data,
        id: data.id || `QC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(records.length + 1).toString().padStart(2, '0')}`
      };
      records.push(newRecord);
      setStorageItem('qc_records', records);

      // Update Production Batch status to match QC
      const batches = getStorageItem<ProductionBatch[]>('production_batches', INITIAL_PRODUCTION_BATCHES);
      const batch = batches.find(b => b.id === newRecord.batchId);
      if (batch) {
        batch.status = newRecord.status === 'Approved' ? 'QC Approved' : 'QC Failed';
        setStorageItem('production_batches', batches);
        
        // If approved, add produced quantity to Product stock
        if (newRecord.status === 'Approved') {
          const products = getStorageItem<Product[]>('products', INITIAL_PRODUCTS);
          const product = products.find(p => p.id === batch.productId);
          if (product) {
            product.stock += batch.quantityProduced;
            setStorageItem('products', products);
          }
        }
      }

      logAudit('Create QC Inspection', 'QualityControl', `Created inspection record ${newRecord.id} for batch ${newRecord.batchId}`);
      return { data: newRecord };
    }

    if (url === '/customers') {
      const customers = getStorageItem<Customer[]>('customers', INITIAL_CUSTOMERS);
      const newCust = {
        ...data,
        id: data.id || `CUST-${(customers.length + 1).toString().padStart(3, '0')}`,
        outstandingBalance: Number(data.outstandingBalance || 0),
        creditLimit: Number(data.creditLimit || 50000)
      };
      customers.push(newCust);
      setStorageItem('customers', customers);
      logAudit('Create Customer', 'Customers', `Added customer ${newCust.name} (${newCust.id})`);
      return { data: newCust };
    }

    if (url === '/orders') {
      const orders = getStorageItem<Order[]>('orders', INITIAL_ORDERS);
      const newOrder: Order = {
        ...data,
        id: data.id || `${data.type === 'Sales' ? 'SO' : 'PO'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(orders.length + 1).toString().padStart(2, '0')}`,
        subtotal: Number(data.subtotal || 0),
        discount: Number(data.discount || 0),
        gstAmount: Number(data.gstAmount || 0),
        shippingAmount: Number(data.shippingAmount || 0),
        totalAmount: Number(data.totalAmount || 0)
      };
      orders.push(newOrder);
      setStorageItem('orders', orders);

      // Update Outstanding balance
      if (newOrder.type === 'Sales' && newOrder.customerId) {
        const customers = getStorageItem<Customer[]>('customers', INITIAL_CUSTOMERS);
        const cust = customers.find(c => c.id === newOrder.customerId);
        if (cust && newOrder.paymentStatus !== 'Paid') {
          const outstandingAdd = newOrder.paymentStatus === 'Partially Paid' ? newOrder.totalAmount / 2 : newOrder.totalAmount;
          cust.outstandingBalance += outstandingAdd;
          setStorageItem('customers', customers);
        }
      } else if (newOrder.type === 'Purchase' && newOrder.supplierId) {
        const suppliers = getStorageItem<Supplier[]>('suppliers', INITIAL_SUPPLIERS);
        const sup = suppliers.find(s => s.id === newOrder.supplierId);
        if (sup && newOrder.paymentStatus !== 'Paid') {
          const outstandingAdd = newOrder.paymentStatus === 'Partially Paid' ? newOrder.totalAmount / 2 : newOrder.totalAmount;
          sup.outstandingBalance += outstandingAdd;
          setStorageItem('suppliers', suppliers);
        }

        // If Purchase Order is Delivered, increase Raw Material stock
        if (newOrder.orderStatus === 'Delivered') {
          const materials = getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS);
          newOrder.items.forEach(orderItem => {
            const mat = materials.find(m => m.id === orderItem.productId); // material id stored in productId for item row
            if (mat) {
              mat.quantity += orderItem.quantity;
              mat.status = mat.quantity >= mat.minimumStock ? 'In Stock' : 'Low Stock';
              // Check if we can clear notifications
              const alerts = getStorageItem<NotificationAlert[]>('notifications', INITIAL_NOTIFICATIONS);
              const cleared = alerts.filter(a => !(a.module === 'Inventory' && a.message.includes(mat.name)));
              setStorageItem('notifications', cleared);
            }
          });
          setStorageItem('raw_materials', materials);
        }
      }

      logAudit(`Create ${newOrder.type} Order`, 'Orders', `Created order ${newOrder.id} totaling ₹${newOrder.totalAmount}`);
      return { data: newOrder };
    }

    if (url === '/maintenance') {
      const logs = getStorageItem<MaintenanceLog[]>('maintenance_logs', INITIAL_MAINTENANCE_LOGS);
      const newLog = {
        ...data,
        id: data.id || `MNT-${(logs.length + 1).toString().padStart(3, '0')}`,
        cost: Number(data.cost || 0)
      };
      logs.push(newLog);
      setStorageItem('maintenance_logs', logs);
      logAudit('Add Maintenance Log', 'Maintenance', `Logged maintenance for machine: ${newLog.machineName}`);
      return { data: newLog };
    }

    throw new Error(`Endpoint not found: ${url}`);
  },

  put: async (url: string, data: any): Promise<any> => {
    await delay();

    // UPDATE OPERATIONS (Check prefix to parse id)
    if (url.startsWith('/employees/')) {
      const id = url.split('/').pop();
      const employees = getStorageItem<Employee[]>('employees', INITIAL_EMPLOYEES);
      const index = employees.findIndex(e => e.id === id);
      if (index === -1) throw new Error('Employee not found');
      employees[index] = { ...employees[index], ...data };
      setStorageItem('employees', employees);
      logAudit('Update Employee', 'Employees', `Modified employee ${employees[index].name} (${id})`);
      return { data: employees[index] };
    }

    if (url.startsWith('/suppliers/')) {
      const id = url.split('/').pop();
      const suppliers = getStorageItem<Supplier[]>('suppliers', INITIAL_SUPPLIERS);
      const index = suppliers.findIndex(s => s.id === id);
      if (index === -1) throw new Error('Supplier not found');
      suppliers[index] = { ...suppliers[index], ...data, outstandingBalance: Number(data.outstandingBalance || 0), rating: Number(data.rating || 5) };
      setStorageItem('suppliers', suppliers);
      logAudit('Update Supplier', 'Suppliers', `Modified supplier ${suppliers[index].company} (${id})`);
      return { data: suppliers[index] };
    }

    if (url.startsWith('/raw-materials/')) {
      const id = url.split('/').pop();
      const materials = getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS);
      const index = materials.findIndex(m => m.id === id);
      if (index === -1) throw new Error('Raw material not found');
      materials[index] = {
        ...materials[index],
        ...data,
        quantity: Number(data.quantity || 0),
        cost: Number(data.cost || 0),
        minimumStock: Number(data.minimumStock || 100),
        maximumStock: Number(data.maximumStock || 1000)
      };
      setStorageItem('raw_materials', materials);
      logAudit('Update Raw Material', 'RawMaterials', `Modified raw material ${materials[index].name} (${id})`);
      return { data: materials[index] };
    }

    if (url.startsWith('/products/')) {
      const id = url.split('/').pop();
      const products = getStorageItem<Product[]>('products', INITIAL_PRODUCTS);
      const index = products.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Product not found');
      products[index] = {
        ...products[index],
        ...data,
        price: Number(data.price || 0),
        cost: Number(data.cost || 0),
        weight: Number(data.weight || 0),
        stock: Number(data.stock || 0),
        gst: Number(data.gst || 18),
        mrp: Number(data.mrp || 0),
        recipe: data.recipe || products[index].recipe
      };
      setStorageItem('products', products);
      logAudit('Update Product', 'Products', `Modified product ${products[index].name} (${id})`);
      return { data: products[index] };
    }

    if (url.startsWith('/production-batches/')) {
      const id = url.split('/').pop();
      const batches = getStorageItem<ProductionBatch[]>('production_batches', INITIAL_PRODUCTION_BATCHES);
      const index = batches.findIndex(b => b.id === id);
      if (index === -1) throw new Error('Production batch not found');
      
      const prevStatus = batches[index].status;
      batches[index] = {
        ...batches[index],
        ...data,
        quantityPlanned: Number(data.quantityPlanned || 0),
        quantityProduced: Number(data.quantityProduced || 0),
        quantityRejected: Number(data.quantityRejected || 0),
        efficiency: Number(data.efficiency || 0)
      };

      // Handle transitions (e.g., if transitions to completed, auto-trigger a pending QC record)
      if (data.status === 'Completed' && prevStatus !== 'Completed') {
        const qcRecords = getStorageItem<QualityControlRecord[]>('qc_records', INITIAL_QC_RECORDS);
        const existingQC = qcRecords.find(r => r.batchId === id);
        if (!existingQC) {
          const newQC: QualityControlRecord = {
            id: `QC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(qcRecords.length + 1).toString().padStart(2, '0')}`,
            batchId: batches[index].id,
            productName: batches[index].productName,
            inspectionDate: new Date().toISOString().slice(0, 10),
            inspectorName: 'Meera Nair',
            parameters: [
              { name: 'Moisture Level (<3%)', value: 'Pending Lab', status: 'Pass' },
              { name: 'Weight Consistency', value: `${(batches[index].quantityProduced > 0 ? 100 : 0)}g avg`, status: 'Pass' },
              { name: 'Pathogen Culture (24h)', value: 'Under Incubation', status: 'Pass' }
            ],
            status: 'Pending Decision',
            remarks: 'Auto-triggered upon production completion.'
          };
          qcRecords.unshift(newQC);
          setStorageItem('qc_records', qcRecords);
        }
      }

      setStorageItem('production_batches', batches);
      logAudit('Update Production Batch', 'Production', `Modified production batch ${id} (Status: ${batches[index].status})`);
      return { data: batches[index] };
    }

    if (url.startsWith('/customers/')) {
      const id = url.split('/').pop();
      const customers = getStorageItem<Customer[]>('customers', INITIAL_CUSTOMERS);
      const index = customers.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Customer not found');
      customers[index] = { ...customers[index], ...data, outstandingBalance: Number(data.outstandingBalance || 0), creditLimit: Number(data.creditLimit || 50000) };
      setStorageItem('customers', customers);
      logAudit('Update Customer', 'Customers', `Modified customer ${customers[index].name} (${id})`);
      return { data: customers[index] };
    }

    if (url.startsWith('/orders/')) {
      const id = url.split('/').pop();
      const orders = getStorageItem<Order[]>('orders', INITIAL_ORDERS);
      const index = orders.findIndex(o => o.id === id);
      if (index === -1) throw new Error('Order not found');
      
      const prevOrderStatus = orders[index].orderStatus;
      orders[index] = { ...orders[index], ...data };

      // If transition to Delivered for Purchase Orders just now, add stocks
      if (orders[index].type === 'Purchase' && orders[index].orderStatus === 'Delivered' && prevOrderStatus !== 'Delivered') {
        const materials = getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS);
        orders[index].items.forEach(orderItem => {
          const mat = materials.find(m => m.id === orderItem.productId);
          if (mat) {
            mat.quantity += orderItem.quantity;
            mat.status = mat.quantity >= mat.minimumStock ? 'In Stock' : 'Low Stock';
          }
        });
        setStorageItem('raw_materials', materials);
      }

      setStorageItem('orders', orders);
      logAudit('Update Order', 'Orders', `Modified order ${id} (Status: ${orders[index].orderStatus}, Payment: ${orders[index].paymentStatus})`);
      return { data: orders[index] };
    }

    if (url.startsWith('/maintenance/')) {
      const id = url.split('/').pop();
      const logs = getStorageItem<MaintenanceLog[]>('maintenance_logs', INITIAL_MAINTENANCE_LOGS);
      const index = logs.findIndex(l => l.id === id);
      if (index === -1) throw new Error('Maintenance log not found');
      logs[index] = { ...logs[index], ...data, cost: Number(data.cost || 0) };
      setStorageItem('maintenance_logs', logs);
      logAudit('Update Maintenance Log', 'Maintenance', `Modified maintenance log ${id} for machine: ${logs[index].machineName}`);
      return { data: logs[index] };
    }

    throw new Error(`Endpoint not found: ${url}`);
  },

  delete: async (url: string): Promise<any> => {
    await delay();

    if (url.startsWith('/employees/')) {
      const id = url.split('/').pop();
      const employees = getStorageItem<Employee[]>('employees', INITIAL_EMPLOYEES);
      const filtered = employees.filter(e => e.id !== id);
      setStorageItem('employees', filtered);
      logAudit('Delete Employee', 'Employees', `Deleted employee ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/suppliers/')) {
      const id = url.split('/').pop();
      const suppliers = getStorageItem<Supplier[]>('suppliers', INITIAL_SUPPLIERS);
      const filtered = suppliers.filter(s => s.id !== id);
      setStorageItem('suppliers', filtered);
      logAudit('Delete Supplier', 'Suppliers', `Deleted supplier ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/raw-materials/')) {
      const id = url.split('/').pop();
      const materials = getStorageItem<RawMaterial[]>('raw_materials', INITIAL_RAW_MATERIALS);
      const filtered = materials.filter(m => m.id !== id);
      setStorageItem('raw_materials', filtered);
      logAudit('Delete Raw Material', 'RawMaterials', `Deleted raw material ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/products/')) {
      const id = url.split('/').pop();
      const products = getStorageItem<Product[]>('products', INITIAL_PRODUCTS);
      const filtered = products.filter(p => p.id !== id);
      setStorageItem('products', filtered);
      logAudit('Delete Product', 'Products', `Deleted product ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/production-batches/')) {
      const id = url.split('/').pop();
      const batches = getStorageItem<ProductionBatch[]>('production_batches', INITIAL_PRODUCTION_BATCHES);
      const filtered = batches.filter(b => b.id !== id);
      setStorageItem('production_batches', filtered);
      logAudit('Delete Production Batch', 'Production', `Deleted production batch ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/customers/')) {
      const id = url.split('/').pop();
      const customers = getStorageItem<Customer[]>('customers', INITIAL_CUSTOMERS);
      const filtered = customers.filter(c => c.id !== id);
      setStorageItem('customers', filtered);
      logAudit('Delete Customer', 'Customers', `Deleted customer ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/orders/')) {
      const id = url.split('/').pop();
      const orders = getStorageItem<Order[]>('orders', INITIAL_ORDERS);
      const filtered = orders.filter(o => o.id !== id);
      setStorageItem('orders', filtered);
      logAudit('Delete Order', 'Orders', `Deleted order ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/maintenance/')) {
      const id = url.split('/').pop();
      const logs = getStorageItem<MaintenanceLog[]>('maintenance_logs', INITIAL_MAINTENANCE_LOGS);
      const filtered = logs.filter(l => l.id !== id);
      setStorageItem('maintenance_logs', filtered);
      logAudit('Delete Maintenance Log', 'Maintenance', `Deleted maintenance log ID: ${id}`);
      return { data: { success: true } };
    }

    if (url.startsWith('/notifications/')) {
      const id = url.split('/').pop();
      const alerts = getStorageItem<NotificationAlert[]>('notifications', INITIAL_NOTIFICATIONS);
      const filtered = alerts.filter(a => a.id !== id);
      setStorageItem('notifications', filtered);
      return { data: { success: true } };
    }

    throw new Error(`Endpoint not found: ${url}`);
  }
};

import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://192.168.0.101:8000',
});

// We only keep the UNINTEGRATED modules pointing to the local mock
const NON_INTEGRATED_PREFIXES = [
  '/auth',
  '/raw-materials',
  '/billing',
  '/attendance',
];

const isMock = (url: string) => NON_INTEGRATED_PREFIXES.some(prefix => url.startsWith(prefix));

export const api = {
  get: async (url: string, config?: any) => {
    if (isMock(url)) return mockApi.get(url);
    return axiosInstance.get(url, config);
  },
  post: async (url: string, data?: any, config?: any) => {
    if (isMock(url)) return mockApi.post(url, data);
    return axiosInstance.post(url, data, config);
  },
  put: async (url: string, data?: any, config?: any) => {
    if (isMock(url)) return mockApi.put(url, data);
    return axiosInstance.put(url, data, config);
  },
  delete: async (url: string, config?: any) => {
    if (isMock(url)) return mockApi.delete(url);
    return axiosInstance.delete(url, config);
  }
};
