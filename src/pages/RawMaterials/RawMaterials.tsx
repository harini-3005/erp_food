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

import { rawMaterialService } from '../../services/rawMaterialService';
import { supplierService } from '../../services/supplierService';
import { useNotifications } from '../../context/NotificationContext';
import { RawMaterial, Supplier } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const RawMaterials: React.FC = () => {
  const { showToast } = useNotifications();
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal and action state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<RawMaterial>>({
    name: '',
    category: 'Ingredients',
    quantity: 0,
    unit: 'kg',
    cost: 0,
    batch: '',
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    warehouse: 'Warehouse A (Dry Goods)',
    supplierId: '',
    supplierName: '',
    minimumStock: 100,
    maximumStock: 1000,
    status: 'In Stock'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [mats, sups] = await Promise.all([
        rawMaterialService.getAll(),
        supplierService.getAll()
      ]);
      setMaterials(mats);
      setSuppliers(sups);
      
      if (sups.length > 0 && !formData.supplierId) {
        setFormData(prev => ({
          ...prev,
          supplierId: sups[0].id,
          supplierName: sups[0].company
        }));
      }
    } catch (err) {
      showToast('Error fetching raw materials inventory state', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      category: 'Ingredients',
      quantity: 150,
      unit: 'kg',
      cost: 45,
      batch: `LOT-${Math.floor(1000 + Math.random() * 9000)}`,
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      warehouse: 'Warehouse A (Dry Goods)',
      supplierId: suppliers[0]?.id || 'VEN-001',
      supplierName: suppliers[0]?.company || 'Select Supplier',
      minimumStock: 50,
      maximumStock: 500,
      status: 'In Stock'
    });
    setFormOpen(true);
  };

  const handleOpenEdit = (material: RawMaterial) => {
    setEditingId(material.id);
    setFormData({ ...material });
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await rawMaterialService.delete(deleteId);
      showToast('Raw material record purged.', 'success');
      setDeleteId(null);
      loadData();
    } catch (err) {
      showToast('Error purging material record', 'error');
    }
  };

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.batch || formData.quantity! < 0 || formData.cost! < 0) {
      showToast('Please specify valid ingredient details, batch code, and quantity values.', 'error');
      return;
    }

    try {
      const activeSup = suppliers.find(s => s.id === formData.supplierId);
      const submission = {
        ...formData,
        supplierName: activeSup ? activeSup.company : formData.supplierName
      };

      if (editingId) {
        await rawMaterialService.update(editingId, submission);
        showToast('Material log parameters adjusted.', 'success');
      } else {
        await rawMaterialService.create(submission);
        showToast('New raw ingredient bin registered in ledger.', 'success');
      }
      setFormOpen(false);
      loadData();
    } catch (err) {
      showToast('Failed to save material record', 'error');
    }
  };

  const columns: DataColumn<RawMaterial>[] = [
    {
      id: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'name',
      label: 'Material / Ingredient',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{row.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{row.category}</Typography>
        </Box>
      )
    },
    {
      id: 'quantity',
      label: 'In Stock Weight',
      sortable: true,
      render: (row) => (
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {row.quantity.toLocaleString()} {row.unit}
        </Typography>
      )
    },
    {
      id: 'cost',
      label: 'Unit Cost',
      sortable: true,
      render: (row) => <Typography variant="body2">₹{row.cost.toLocaleString()} / {row.unit}</Typography>
    },
    {
      id: 'batch',
      label: 'Lot Reference',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{row.batch}</Typography>
    },
    { id: 'warehouse', label: 'Warehouse Location', sortable: true },
    { id: 'supplierName', label: 'Contract Supplier', sortable: true },
    { id: 'expiryDate', label: 'Expiration', sortable: true },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusChip status={row.status} />
    },
    { id: 'actions', label: '' }
  ];

  if (loading) return <Loader message="Indexing food warehouse ingredient bins..." />;

  return (
    <Box id="raw-material-module-view">
      <PageHeader
        title="Raw Ingredients Ledger"
        subtitle="Manage flours, sweeteners, carton packaging materials, and batch lot expirations."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Raw Materials' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Add Raw Material
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={materials}
        searchField="name"
        searchPlaceholder="Search materials by keyword..."
        filterOptions={[
          { field: 'category', label: 'Category', options: ['Ingredients', 'Packaging Materials', 'Additives & Flavors'] },
          { field: 'warehouse', label: 'Warehouse', options: ['Warehouse A (Dry Goods)', 'Warehouse B (Liquid/Oils)', 'Warehouse C (Cold Storage)', 'Warehouse D (Packaging)'] },
          { field: 'status', label: 'Status', options: ['In Stock', 'Low Stock', 'Out of Stock', 'Expired', 'Damaged'] }
        ]}
        actions={(row) => (
          <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
            <IconButton size="small" color="secondary" onClick={() => handleOpenEdit(row)} title="Adjust Parameters">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)} title="Purge Bin Record">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        )}
        exportModuleName="Raw_Materials_Ledger"
        onImportSuccess={loadData}
      />

      {/* Forms modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{editingId ? 'Modify Material Bin Parameters' : 'Onboard New Raw Material'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Ingredient / Material Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Material Category"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Ingredients">Ingredients (Wheat, Sugar, Salt)</option>
                <option value="Packaging Materials">Packaging (Cartons, Polyrolls)</option>
                <option value="Additives & Flavors">Additives & Flavors (Colors, Preservatives)</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Initial Stock Quantity"
                value={formData.quantity}
                onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Measurement Unit"
                value={formData.unit}
                onChange={e => setFormData({ ...formData, unit: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="kg">kilograms (kg)</option>
                <option value="liters">liters (l)</option>
                <option value="pieces">pieces (pcs)</option>
                <option value="g">grams (g)</option>
                <option value="bags">bags</option>
                <option value="cartons">cartons</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Purchase Rate Cost (₹)"
                value={formData.cost}
                onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Lot Batch Number"
                value={formData.batch}
                onChange={e => setFormData({ ...formData, batch: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Expiry Date"
                type="date"
                value={formData.expiryDate}
                onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Storage Warehouse"
                value={formData.warehouse}
                onChange={e => setFormData({ ...formData, warehouse: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Warehouse A (Dry Goods)">Warehouse A (Dry Goods)</option>
                <option value="Warehouse B (Liquid/Oils)">Warehouse B (Liquid/Oils)</option>
                <option value="Warehouse C (Cold Storage)">Warehouse C (Cold Storage)</option>
                <option value="Warehouse D (Packaging)">Warehouse D (Packaging)</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Minimum Stock Threshold"
                value={formData.minimumStock}
                onChange={e => setFormData({ ...formData, minimumStock: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Maximum Storage Limit"
                value={formData.maximumStock}
                onChange={e => setFormData({ ...formData, maximumStock: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Primary Sourcing Supplier"
                value={formData.supplierId}
                onChange={e => setFormData({ ...formData, supplierId: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.company}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Stock Bin Status"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                slotProps={{ select: { native: true } }}
              >
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Expired">Expired</option>
                <option value="Damaged">Damaged</option>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleFormSubmit} variant="contained" color="secondary">
            {editingId ? 'Save Parameters' : 'Register Material'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Purge Raw Material ledger"
        message="Are you sure you want to delete this material item from active stock logs? This will disrupt recipe BOM matches of associated products."
        confirmText="Purge Material Log"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};
export default RawMaterials;
