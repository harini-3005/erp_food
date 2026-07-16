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
  Grid
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import { customerService } from '../../services/customerService';
import { useNotifications } from '../../context/NotificationContext';
import { Customer } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const Customers: React.FC = () => {
  const { showToast } = useNotifications();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    gst: '',
    creditLimit: 500000,
    outstandingAmount: 0,
    status: 'Active'
  });

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await customerService.getAll();
      setCustomers(res);
    } catch (err) {
      showToast('Error syncing corporate customer directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: 'Maharashtra',
      pincode: '',
      gst: '',
      creditLimit: 300000,
      outstandingAmount: 0,
      status: 'Active'
    });
    setFormOpen(true);
  };

  const handleOpenEdit = (cust: Customer) => {
    setEditingId(cust.id);
    setFormData({ ...cust });
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await customerService.delete(deleteId);
      showToast('Wholesale corporate client de-registered.', 'success');
      setDeleteId(null);
      loadCustomers();
    } catch (err) {
      showToast('Error de-registering customer account', 'error');
    }
  };

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.email || !formData.gst || formData.creditLimit! < 0) {
      showToast('Please specify valid company name, corporate GSTIN, credit limits, and email info.', 'error');
      return;
    }

    try {
      if (editingId) {
        await customerService.update(editingId, formData);
        showToast('Client credit parameters adjusted.', 'success');
      } else {
        await customerService.create(formData);
        showToast('New corporate wholesale account onboarded.', 'success');
      }
      setFormOpen(false);
      loadCustomers();
    } catch (err) {
      showToast('Failed to save customer account changes', 'error');
    }
  };

  const columns: DataColumn<Customer>[] = [
    {
      id: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'name',
      label: 'Wholesale Distributor',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{row.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>GSTIN: {row.gst}</Typography>
        </Box>
      )
    },
    { id: 'email', label: 'Email ID' },
    { id: 'phone', label: 'Contact Number' },
    {
      id: 'creditLimit',
      label: 'Approved Limit (INR)',
      sortable: true,
      render: (row) => <Typography variant="body2">₹{row.creditLimit.toLocaleString()}</Typography>
    },
    {
      id: 'outstandingAmount',
      label: 'Receivables Outstanding',
      sortable: true,
      render: (row) => {
        const amt = row.outstandingAmount || 0;
        return (
          <Typography variant="body1" sx={{ fontWeight: amt > 0 ? 600 : 400, color: amt > 0 ? 'error.main' : 'inherit' }}>
            ₹{amt.toLocaleString()}
          </Typography>
        );
      }
    },
    {
      id: 'city',
      label: 'Location Region',
      sortable: true,
      render: (row) => <Typography variant="body2">{row.city}, {row.state}</Typography>
    },
    {
      id: 'status',
      label: 'Account Status',
      sortable: true,
      render: (row) => <StatusChip status={row.status} />
    },
    { id: 'actions', label: '' }
  ];

  if (loading) return <Loader message="Accessing global B2B distributor registries..." />;

  return (
    <Box id="customer-module-view">
      <PageHeader
        title="Distributors & Wholesale Accounts"
        subtitle="Manage B2B wholesale retail partners, check outstanding credit limits, and configure shipping parameters."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Distributors' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Onboard Distributor
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={customers}
        searchField="name"
        searchPlaceholder="Search distributors by corporate title..."
        filterOptions={[
          { field: 'state', label: 'State Region', options: ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal'] },
          { field: 'status', label: 'Account Status', options: ['Active', 'Suspended'] }
        ]}
        actions={(row) => (
          <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
            <IconButton size="small" color="secondary" onClick={() => handleOpenEdit(row)} title="Adjust Limits">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)} title="Deregister Account">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        )}
        exportModuleName="B2B_Customer_Registry"
        onImportSuccess={loadCustomers}
      />

      {/* Forms Modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{editingId ? 'Modify Client Credit Parameters' : 'Onboard Wholesale Client'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Distributor Corporate Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Billing Contact Email"
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Contact Phone"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Corporate GSTIN ID"
                value={formData.gst}
                onChange={e => setFormData({ ...formData, gst: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Agreed Credit Limit (₹)"
                value={formData.creditLimit}
                onChange={e => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Starting Outstanding Amount (₹)"
                value={formData.outstandingAmount || 0}
                onChange={e => setFormData({ ...formData, outstandingAmount: Number(e.target.value) })}
                disabled={Boolean(editingId)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="City Hub"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="State Region"
                value={formData.state}
                onChange={e => setFormData({ ...formData, state: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Billing Pincode"
                value={formData.pincode}
                onChange={e => setFormData({ ...formData, pincode: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Credit Account Status"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Active">Active</option>
                <option value="Suspended">Suspended (Lock Invoicing)</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="HQ Shipping Delivery Address"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleFormSubmit} variant="contained" color="secondary">
            {editingId ? 'Modify Parameters' : 'Register Distributor'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Deregister Distributor Account"
        message="Are you sure you want to delete this distributor's account profile? Active invoices, credit liabilities, and order dispatches will be locked."
        confirmText="Confirm Deregistration"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};
export default Customers;
