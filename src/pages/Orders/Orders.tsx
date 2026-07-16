/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Stack,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Divider,
  Card,
  CardContent,
  Grid
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ReceiptIcon from '@mui/icons-material/Receipt';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { supplierService } from '../../services/supplierService';
import { productService } from '../../services/productService';
import { rawMaterialService } from '../../services/rawMaterialService';
import { useNotifications } from '../../context/NotificationContext';
import { Order, Customer, Supplier, Product, RawMaterial } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const Orders: React.FC = () => {
  const { showToast } = useNotifications();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  // States
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    type: 'Sales' as 'Sales' | 'Purchase',
    partyId: '',
    productId: '',
    quantity: 100,
    discountPercent: 0,
    shippingCharges: 1500,
    date: new Date().toISOString().slice(0, 10),
    paymentStatus: 'Unpaid',
    orderStatus: 'Pending'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [ordRes, custRes, supRes, prodRes, matRes] = await Promise.all([
        orderService.getAll(),
        customerService.getAll(),
        supplierService.getAll(),
        productService.getAll(),
        rawMaterialService.getAll()
      ]);

      setOrders(ordRes);
      setCustomers(custRes);
      setSuppliers(supRes);
      setProducts(prodRes);
      setMaterials(matRes);

      if (ordRes.length > 0 && selectedOrder) {
        const refreshedSelected = ordRes.find(o => o.id === selectedOrder.id);
        setSelectedOrder(refreshedSelected || null);
      }

      // Pre-fill party & product based on default Sales type
      if (custRes.length > 0 && prodRes.length > 0) {
        setFormData(prev => ({
          ...prev,
          partyId: custRes[0].id,
          productId: prodRes[0].id
        }));
      }
    } catch (e) {
      showToast('Error syncing commercial transaction ledgers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setFormData({
      type: 'Sales',
      partyId: customers[0]?.id || '',
      productId: products[0]?.id || '',
      quantity: 500,
      discountPercent: 5,
      shippingCharges: 1200,
      date: new Date().toISOString().slice(0, 10),
      paymentStatus: 'Unpaid',
      orderStatus: 'Pending'
    });
    setFormOpen(true);
  };

  const handleTypeChange = (type: 'Sales' | 'Purchase') => {
    setFormData(prev => ({
      ...prev,
      type,
      partyId: type === 'Sales' ? (customers[0]?.id || '') : (suppliers[0]?.id || ''),
      productId: type === 'Sales' ? (products[0]?.id || '') : (materials[0]?.id || '')
    }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await orderService.delete(deleteId);
      showToast('Commercial invoice cancelled and deleted.', 'success');
      setDeleteId(null);
      if (selectedOrder?.id === deleteId) {
        setSelectedOrder(null);
      }
      loadData();
    } catch (err) {
      showToast('Error cancelling commercial order', 'error');
    }
  };

  const handleFormSubmit = async () => {
    if (!formData.partyId || !formData.productId || formData.quantity <= 0) {
      showToast('Please specify valid counterparty, SKU, and positive quantity volume.', 'error');
      return;
    }

    try {
      // Find titles
      let partyName = '';
      let productName = '';
      let unitPrice = 0;
      let gstPercent = 18;

      if (formData.type === 'Sales') {
        const cust = customers.find(c => c.id === formData.partyId);
        partyName = cust ? cust.name : 'Unknown Customer';
        const prod = products.find(p => p.id === formData.productId);
        productName = prod ? prod.name : 'Unknown SKU';
        unitPrice = prod ? prod.price : 0;
        gstPercent = prod ? prod.gst : 18;
      } else {
        const sup = suppliers.find(s => s.id === formData.partyId);
        partyName = sup ? sup.company : 'Unknown Supplier';
        const mat = materials.find(m => m.id === formData.productId);
        productName = mat ? mat.name : 'Unknown Ingredient';
        unitPrice = mat ? mat.cost : 0;
        gstPercent = 18; // standard GST on materials
      }

      // Calculate totals
      const subtotal = unitPrice * formData.quantity;
      const discount = (subtotal * formData.discountPercent) / 100;
      const taxableAmount = subtotal - discount;
      const gstAmount = (taxableAmount * gstPercent) / 100;
      const totalAmount = taxableAmount + gstAmount + formData.shippingCharges;

      const payload = {
        type: formData.type,
        partyId: formData.partyId,
        customerName: formData.type === 'Sales' ? partyName : undefined,
        supplierName: formData.type === 'Purchase' ? partyName : undefined,
        date: formData.date,
        items: [
          {
            productId: formData.productId,
            name: productName,
            quantity: formData.quantity,
            price: unitPrice,
            gst: 18,
            subtotal
          }
        ],
        subtotal,
        discount,
        gstAmount,
        shippingCharges: formData.shippingCharges,
        totalAmount,
        paymentStatus: formData.paymentStatus as any,
        orderStatus: formData.orderStatus as any
      };

      await orderService.create(payload);
      showToast('Corporate trade invoice posted to financial ledger.', 'success');
      setFormOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Invoice save parameters failure.', 'error');
    }
  };

  const handleUpdateStatus = async (status: 'Paid' | 'Shipped' | 'Delivered') => {
    if (!selectedOrder) return;
    try {
      if (status === 'Paid') {
        await orderService.update(selectedOrder.id, { paymentStatus: 'Paid' });
        showToast('Payment received and posted to treasury.', 'success');
      } else {
        await orderService.update(selectedOrder.id, { orderStatus: status });
        showToast(`Logistics status updated to: ${status}`, 'success');
      }
      loadData();
    } catch (e) {
      showToast('Failed to update commercial status values', 'error');
    }
  };

  const columns: DataColumn<Order>[] = [
    {
      id: 'id',
      label: 'Invoice ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'type',
      label: 'Trade Mode',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: row.type === 'Sales' ? 'secondary.main' : 'primary.main' }}>
          {row.type === 'Sales' ? 'B2B Sales' : 'Purchase PO'}
        </Typography>
      )
    },
    {
      id: 'customerName',
      label: 'Trading Associate Party',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {row.type === 'Sales' ? row.customerName : row.supplierName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.725rem' }}>Dated: {row.date}</Typography>
        </Box>
      )
    },
    {
      id: 'totalAmount',
      label: 'Total Bill (INR)',
      sortable: true,
      render: (row) => (
        <Typography variant="body1" sx={{ fontWeight: 700 }}>
          ₹{row.totalAmount.toLocaleString()}
        </Typography>
      )
    },
    {
      id: 'paymentStatus',
      label: 'Receipt State',
      sortable: true,
      render: (row) => <StatusChip status={row.paymentStatus} />
    },
    {
      id: 'orderStatus',
      label: 'Logistics State',
      sortable: true,
      render: (row) => <StatusChip status={row.orderStatus} />
    },
    { id: 'actions', label: '' }
  ];

  if (loading) return <Loader message="Accessing commercial trade transaction ledgers..." />;

  return (
    <Box id="orders-module-view">
      <PageHeader
        title="Invoicing & B2B Orders Desk"
        subtitle="Process Sales Orders from B2B Wholesalers and dispatch Purchase Orders (POs) to raw ingredient suppliers."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Invoicing & Orders' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Record New Invoice
          </Button>
        }
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: selectedOrder ? 8 : 12 }}>
          <DataTable
            columns={columns}
            rows={orders}
            searchField="customerName"
            searchPlaceholder="Search invoices by associate name..."
            filterOptions={[
              { field: 'type', label: 'Invoicing Type', options: ['Sales', 'Purchase'] },
              { field: 'paymentStatus', label: 'Receipt status', options: ['Paid', 'Unpaid', 'Overdue'] },
              { field: 'orderStatus', label: 'Logistics State', options: ['Pending', 'Shipped', 'Delivered', 'Cancelled'] }
            ]}
            actions={(row) => (
              <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                <IconButton size="small" color="primary" onClick={() => setSelectedOrder(row)} title="View Invoice details">
                  <ReceiptIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)} title="Cancel Invoice">
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            )}
            exportModuleName="Commercial_Ledgers_Invoice_Registry"
            onImportSuccess={loadData}
          />
        </Grid>

        {/* Selected Order Detailed Sidebar Drawer Panel */}
        {selectedOrder && (
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ position: 'sticky', top: '90px', border: '1px solid #CBD5E1' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h4" sx={{ fontSize: '1.125rem', fontWeight: 600 }}>Commercial Invoice details</Typography>
                  <Button size="small" color="inherit" onClick={() => setSelectedOrder(null)}>Close</Button>
                </Stack>
                <Divider sx={{ mb: 2 }} />

                <Stack spacing={1.5} sx={{ mb: 2.5 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                    Invoice ID: {selectedOrder.id}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Type: <b>{selectedOrder.type} Ledger</b> • Date: {selectedOrder.date}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    Trading Party: {selectedOrder.type === 'Sales' ? selectedOrder.customerName : selectedOrder.supplierName}
                  </Typography>
                </Stack>

                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>Items List:</Typography>
                <Table size="small" sx={{ border: '1px solid #F1F5F9', mb: 3 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontSize: '0.725rem', fontWeight: 600 }}>Goods Item</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem', fontWeight: 600 }} align="right">Qty</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem', fontWeight: 600 }} align="right">Rate</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedOrder.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontSize: '0.725rem' }}>{item.name}</TableCell>
                        <TableCell sx={{ fontSize: '0.725rem' }} align="right">{item.quantity.toLocaleString()}</TableCell>
                        <TableCell sx={{ fontSize: '0.725rem' }} align="right">₹{item.price.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Totals box */}
                <Stack spacing={1} sx={{ bgcolor: '#F8FAFC', p: 2, borderRadius: 2, border: '1px solid #E2E8F0', mb: 3 }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>Subtotal Base:</Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{selectedOrder.subtotal.toLocaleString()}</Typography>
                  </Stack>
                  <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>Discounts:</Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'error.main' }}>-₹{selectedOrder.discount.toLocaleString()}</Typography>
                  </Stack>
                  <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>GST Tax: (CGST + SGST):</Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{selectedOrder.gstAmount.toLocaleString()}</Typography>
                  </Stack>
                  <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>Shipping & Freight:</Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>₹{(selectedOrder.shippingCharges || 0).toLocaleString()}</Typography>
                  </Stack>
                  <Divider />
                  <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body1" sx={{ fontWeight: 700 }}>Total Payable:</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: 'secondary.main' }}>₹{selectedOrder.totalAmount.toLocaleString()}</Typography>
                  </Stack>
                </Stack>

                {/* Operations */}
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>Update Status:</Typography>
                <Stack spacing={1}>
                  {selectedOrder.paymentStatus === 'Unpaid' && (
                    <Button variant="contained" color="success" size="small" onClick={() => handleUpdateStatus('Paid')}>
                      Receive Payment Settled
                    </Button>
                  )}
                  {selectedOrder.orderStatus === 'Pending' && (
                    <Button variant="outlined" color="primary" size="small" startIcon={<LocalShippingIcon />} onClick={() => handleUpdateStatus('Shipped')}>
                      Dispatch Cargo Vehicle (Ship)
                    </Button>
                  )}
                  {selectedOrder.orderStatus === 'Shipped' && (
                    <Button variant="contained" color="primary" size="small" onClick={() => handleUpdateStatus('Delivered')}>
                      Confirm Destination Delivery
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Forms Modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Compile Commercial Trade Invoice</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <Stack direction="row" spacing={2}>
                <Button
                  variant={formData.type === 'Sales' ? 'contained' : 'outlined'}
                  color="secondary"
                  onClick={() => handleTypeChange('Sales')}
                  sx={{ flex: 1 }}
                >
                  B2B Sales Order
                </Button>
                <Button
                  variant={formData.type === 'Purchase' ? 'contained' : 'outlined'}
                  color="secondary"
                  onClick={() => handleTypeChange('Purchase')}
                  sx={{ flex: 1 }}
                >
                  Purchase Order (PO)
                </Button>
              </Stack>
            </Grid>

            {formData.type === 'Sales' ? (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Select Wholesale Customer"
                  value={formData.partyId}
                  onChange={e => setFormData({ ...formData, partyId: e.target.value })}
                  slotProps={{ select: { native: true } }}
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </TextField>
              </Grid>
            ) : (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Select Raw Material Supplier"
                  value={formData.partyId}
                  onChange={e => setFormData({ ...formData, partyId: e.target.value })}
                  slotProps={{ select: { native: true } }}
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.company}</option>
                  ))}
                </TextField>
              </Grid>
            )}

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={formData.type === 'Sales' ? 'Finished Product to Ship' : 'Raw Ingredient to Procure'}
                value={formData.productId}
                onChange={e => setFormData({ ...formData, productId: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                {formData.type === 'Sales' ? (
                  products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (₹{p.price} / unit)</option>
                  ))
                ) : (
                  materials.map(m => (
                    <option key={m.id} value={m.id}>{m.name} (₹{m.cost} / {m.unit})</option>
                  ))
                )}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Target Quantity Volume"
                value={formData.quantity}
                onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Agreed Discount Percentage (%)"
                value={formData.discountPercent}
                onChange={e => setFormData({ ...formData, discountPercent: Number(e.target.value) })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Shipping & Freight Charges (₹)"
                value={formData.shippingCharges}
                onChange={e => setFormData({ ...formData, shippingCharges: Number(e.target.value) })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Billing Invoicing Date"
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Starting Payment Status"
                value={formData.paymentStatus}
                onChange={e => setFormData({ ...formData, paymentStatus: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Unpaid">Unpaid (Awaiting settlement)</option>
                <option value="Paid">Prepaid (Cleared)</option>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Starting Logistics Status"
                value={formData.orderStatus}
                onChange={e => setFormData({ ...formData, orderStatus: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Pending">Pending dispatch approvals</option>
                <option value="Shipped">Dispatched (transit)</option>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleFormSubmit} variant="contained" color="secondary">
            Generate & Commit Trade Invoice
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Cancel Commercial Invoice"
        message="Are you sure you want to delete this B2B order? Associated warehouse inventory adjustments will be rolled back."
        confirmText="Confirm Deletion"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
        severity="error"
      />
    </Box>
  );
};
export default Orders;
