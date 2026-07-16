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

import { supplierService } from '../../services/supplierService';
import { useNotifications } from '../../context/NotificationContext';
import { Supplier } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const Suppliers: React.FC = () => {
  const { showToast } = useNotifications();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog and form states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Supplier>>({
    company: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    gst: '',
    pan: '',
    paymentTerms: 'Net 30',
    outstandingBalance: 0,
    rating: 5,
    status: 'Active'
  });

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      const res = await supplierService.getAll();
      setSuppliers(res);
    } catch (err) {
      showToast('Error syncing supplier ledger', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      company: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      gst: '',
      pan: '',
      paymentTerms: 'Net 30',
      outstandingBalance: 0,
      rating: 5,
      status: 'Active'
    });
    setFormOpen(true);
  };

  const handleOpenEdit = (sup: Supplier) => {
    setEditingId(sup.id);
    setFormData({ ...sup });
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await supplierService.delete(deleteId);
      showToast('Supplier contract de-registered.', 'success');
      setDeleteId(null);
      loadSuppliers();
    } catch (err) {
      showToast('Error de-registering supplier', 'error');
    }
  };

  const handleFormSubmit = async () => {
    if (!formData.company || !formData.contactPerson || !formData.email || !formData.phone) {
      showToast('Please specify supplier brand, representative, email, and phone contact.', 'error');
      return;
    }

    try {
      if (editingId) {
        await supplierService.update(editingId, formData);
        showToast('Supplier ledger details updated.', 'success');
      } else {
        await supplierService.create(formData);
        showToast('New corporate supplier onboarded.', 'success');
      }
      setFormOpen(false);
      loadSuppliers();
    } catch (err) {
      showToast('Failed to save supplier profile', 'error');
    }
  };

  const columns: DataColumn<Supplier>[] = [
    {
      id: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'company',
      label: 'Supplier Company',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{row.company}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>Rep: {row.contactPerson}</Typography>
        </Box>
      )
    },
    { id: 'email', label: 'Email ID' },
    { id: 'phone', label: 'Contact Number' },
    { id: 'paymentTerms', label: 'Terms', sortable: true },
    {
      id: 'outstandingBalance',
      label: 'Outstanding (INR)',
      sortable: true,
      render: (row) => (
        <Typography variant="body1" sx={{ fontWeight: row.outstandingBalance > 0 ? 600 : 400, color: row.outstandingBalance > 0 ? 'error.main' : 'inherit' }}>
          ₹{row.outstandingBalance.toLocaleString()}
        </Typography>
      )
    },
    {
      id: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.main' }}>
          ★ {row.rating.toFixed(1)}
        </Typography>
      )
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusChip status={row.status} />
    },
    { id: 'actions', label: '' }
  ];

  if (loading) return <Loader message="Accessing global raw material vendor registry..." />;

  return (
    <Box id="supplier-module-view">
      <PageHeader
        title="Supplier Ledger & Contracts"
        subtitle="Manage ingredient manufacturers, contract ratings, and financial payables tracking."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Suppliers' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Onboard Supplier
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={suppliers}
        searchField="company"
        searchPlaceholder="Search suppliers by company name..."
        filterOptions={[
          { field: 'paymentTerms', label: 'Term Option', options: ['Advance', 'Net 15', 'Net 30', 'Net 45'] },
          { field: 'status', label: 'Status', options: ['Active', 'Inactive'] }
        ]}
        actions={(row) => (
          <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
            <IconButton size="small" color="secondary" onClick={() => handleOpenEdit(row)} title="Edit Vendor">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)} title="Deregister Vendor">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        )}
        exportModuleName="Supplier_List"
        onImportSuccess={loadSuppliers}
      />

      {/* Forms Modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{editingId ? 'Modify Supplier Parameters' : 'Onboard New Vendor'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Company Name"
                value={formData.company}
                onChange={e => setFormData({ ...formData, company: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Contact Person Name"
                value={formData.contactPerson}
                onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Corporate GSTIN"
                value={formData.gst}
                onChange={e => setFormData({ ...formData, gst: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Company PAN Identifier"
                value={formData.pan}
                onChange={e => setFormData({ ...formData, pan: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Corporate Email Address"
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
                label="Corporate Mobile Phone"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Agreed Payment Terms"
                value={formData.paymentTerms}
                onChange={e => setFormData({ ...formData, paymentTerms: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Advance">Advance (Prepaid)</option>
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 45">Net 45 Days</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Starting Payables Balance"
                value={formData.outstandingBalance}
                onChange={e => setFormData({ ...formData, outstandingBalance: Number(e.target.value) })}
                disabled={Boolean(editingId)} // locked on edits
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Supplier Rating Index"
                value={formData.rating}
                onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })}
                slotProps={{ select: { native: true } }}
              >
                <option value="5">5.0 (Optimal Deliveries)</option>
                <option value="4">4.0 (Consistent Standard)</option>
                <option value="3">3.0 (Minor Delay Records)</option>
                <option value="2">2.0 (High Rejection Rates)</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Operating Status"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Company Headquarters Registered Address"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleFormSubmit} variant="contained" color="secondary">
            {editingId ? 'Apply Changes' : 'Confirm Onboard'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialogue */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Deregister Supplier Contract"
        message="Are you sure you want to deregister this raw material supplier? This action clears active credit liabilities from local records."
        confirmText="Confirm Deregistration"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};
export default Suppliers;
