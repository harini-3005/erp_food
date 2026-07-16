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
  Divider,
  Grid
} from '@mui/material';

// Icons
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';

import { productionService } from '../../services/productionService';
import { productService } from '../../services/productService';
import { employeeService } from '../../services/employeeService';
import { useNotifications } from '../../context/NotificationContext';
import { ProductionBatch, Product, Employee } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';

export const Production: React.FC = () => {
  const { showToast } = useNotifications();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);

  // Forms states
  const [formData, setFormData] = useState({
    productId: '',
    recipeId: '',
    machineId: 'MAC-MIX-01',
    quantityPlanned: 1000,
    operatorId: '',
    supervisorId: '',
    date: new Date().toISOString().slice(0, 10)
  });

  const [completeForm, setCompleteForm] = useState({
    quantityProduced: 980,
    quantityRejected: 20,
    rejectReason: 'Overbaking crust scorching',
    wasteTracking: [
      { type: 'Flour Dusting Spillage', amount: 3.5, unit: 'kg' }
    ]
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [batRes, prodRes, empRes] = await Promise.all([
        productionService.getBatches(),
        productService.getAll(),
        employeeService.getAll()
      ]);

      setBatches(batRes);
      setProducts(prodRes);
      setEmployees(empRes);

      // Pre-fills
      if (prodRes.length > 0) {
        setFormData(prev => ({
          ...prev,
          productId: prodRes[0].id,
          recipeId: `${prodRes[0].id}-BOM`
        }));
      }

      const activeOps = empRes.filter(e => e.department === 'Production');
      const activeSups = empRes.filter(e => e.designation.includes('Supervisor') || e.department === 'Administration');

      setFormData(prev => ({
        ...prev,
        operatorId: activeOps[0]?.id || '',
        supervisorId: activeSups[0]?.id || ''
      }));

    } catch (e) {
      showToast('Error syncing kitchen machinery active schedules', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    if (products.length === 0) {
      showToast('Register at least one finished product and recipe BOM before starting runs.', 'warning');
      return;
    }
    setFormData({
      productId: products[0].id,
      recipeId: `${products[0].id}-BOM`,
      machineId: 'MAC-MIX-01',
      quantityPlanned: 500,
      operatorId: employees.filter(e => e.department === 'Production')[0]?.id || 'EMP-001',
      supervisorId: employees.filter(e => e.designation.includes('Supervisor'))[0]?.id || 'EMP-002',
      date: new Date().toISOString().slice(0, 10)
    });
    setCreateOpen(true);
  };

  const handleCreateSubmit = async () => {
    if (formData.quantityPlanned <= 0) {
      showToast('Planned output must be greater than zero.', 'error');
      return;
    }

    try {
      const activeProd = products.find(p => p.id === formData.productId);
      const activeOp = employees.find(e => e.id === formData.operatorId);
      const activeSup = employees.find(e => e.id === formData.supervisorId);

      const payload = {
        productId: formData.productId,
        productName: activeProd ? activeProd.name : 'Unknown Product',
        recipeId: formData.recipeId,
        machineId: formData.machineId,
        quantityPlanned: formData.quantityPlanned,
        operatorId: formData.operatorId,
        operatorName: activeOp ? activeOp.name : 'Unassigned Operator',
        supervisorId: formData.supervisorId,
        supervisorName: activeSup ? activeSup.name : 'Unassigned Supervisor',
        date: formData.date
      };

      await productionService.createBatch(payload);
      showToast('Industrial assembly line ignited.', 'success');
      setCreateOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Verification failure or insufficient stock for recipe BOM.', 'error');
    }
  };

  const handleOpenComplete = (id: string) => {
    setSelectedBatchId(id);
    const activeBatch = batches.find(b => b.id === id);
    if (activeBatch) {
      setCompleteForm({
        quantityProduced: activeBatch.quantityPlanned - 5,
        quantityRejected: 5,
        rejectReason: 'Moisture parameters exceeding safety limit',
        wasteTracking: [
          { type: 'Flour/Sugar Dusting Spills', amount: 1.2, unit: 'kg' }
        ]
      });
    }
    setCompleteOpen(true);
  };

  const handleCompleteSubmit = async () => {
    if (!selectedBatchId) return;
    if (completeForm.quantityProduced < 0 || completeForm.quantityRejected < 0) {
      showToast('Yield quantities cannot be negative values.', 'error');
      return;
    }

    try {
      await productionService.updateBatch(selectedBatchId, {
        status: 'Completed',
        quantityProduced: completeForm.quantityProduced,
        quantityRejected: completeForm.quantityRejected,
        efficiency: Math.round((completeForm.quantityProduced / (completeForm.quantityProduced + completeForm.quantityRejected || 1)) * 100),
        wasteTracking: completeForm.wasteTracking.map((w, index) => ({
          materialId: `WH-A-MAT-0${index + 1}`,
          materialName: w.type || 'Spills',
          wasteQuantity: w.amount || 0,
          unit: w.unit || 'kg',
          reason: completeForm.rejectReason
        }))
      });
      showToast('Batch yield quality verified. Finished stock populated.', 'success');
      setCompleteOpen(false);
      setSelectedBatchId(null);
      loadData();
    } catch (err) {
      showToast('Failed to log batch compliance results', 'error');
    }
  };

  const columns: DataColumn<ProductionBatch>[] = [
    {
      id: 'id',
      label: 'Batch ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'productName',
      label: 'Finished SKU Product',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{row.productName}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>BOM Recipe: {row.recipeId}</Typography>
        </Box>
      )
    },
    { id: 'machineId', label: 'Conveyor Machine', sortable: true },
    {
      id: 'quantityPlanned',
      label: 'Planned Yield',
      sortable: true,
      render: (row) => <Typography variant="body2">{row.quantityPlanned.toLocaleString()} units</Typography>
    },
    {
      id: 'quantityProduced',
      label: 'Good Yield (Actual)',
      sortable: true,
      render: (row) => row.status === 'Completed' ? (
        <Typography variant="body1" sx={{ fontWeight: 600, color: 'success.main' }}>
          {row.quantityProduced?.toLocaleString()} units
        </Typography>
      ) : (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Running...</Typography>
      )
    },
    {
      id: 'operatorName',
      label: 'Assigned Personnel',
      render: (row) => (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>{row.operatorName}</Typography>
          {row.supervisorName && (
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.725rem' }}>
              Supervisor: {row.supervisorName}
            </Typography>
          )}
        </Box>
      )
    },
    {
      id: 'efficiency',
      label: 'OEE Efficiency',
      sortable: true,
      render: (row) => row.status === 'Completed' ? (
        <Typography variant="body1" sx={{ fontWeight: 700, color: row.efficiency! >= 85 ? 'success.main' : 'warning.main' }}>
          {row.efficiency!.toFixed(1)}%
        </Typography>
      ) : <Typography variant="body2" sx={{ color: 'text.secondary' }}>Running...</Typography>
    },
    {
      id: 'status',
      label: 'Batch Status',
      sortable: true,
      render: (row) => <StatusChip status={row.status} />
    },
    { id: 'actions', label: '' }
  ];

  if (loading) return <Loader message="Indexing active kitchen machinery and conveyor schedules..." />;

  return (
    <Box id="production-module-view">
      <PageHeader
        title="Production Scheduling & OEE"
        subtitle="Schedule baking ovens, allocate operator shifts, check ingredient formula BOMs, and review reject rates."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Production' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<PlayArrowIcon />} onClick={handleOpenCreate}>
            Launch Production Batch
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={batches}
        searchField="productName"
        searchPlaceholder="Search active batches by product..."
        filterOptions={[
          { field: 'machineId', label: 'Machine Unit', options: ['MAC-MIX-01', 'MAC-OVN-02', 'MAC-FFS-03'] },
          { field: 'status', label: 'Batch Status', options: ['In Progress', 'Completed', 'Cancelled'] }
        ]}
        actions={(row) => (
          <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
            {row.status === 'In Progress' && (
              <IconButton size="small" color="success" onClick={() => handleOpenComplete(row.id)} title="Verify Yield Quality (Complete)">
                <CheckCircleIcon fontSize="small" />
              </IconButton>
            )}
            <IconButton size="small" color="error" onClick={() => productionService.deleteBatch(row.id).then(loadData)} title="Cancel Run">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        )}
        exportModuleName="Production_OEE_Log"
        onImportSuccess={loadData}
      />

      {/* Modal: Launch Run */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Launch Manufacturing Run</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Target Finished Product"
                value={formData.productId}
                onChange={e => setFormData({ ...formData, productId: e.target.value, recipeId: `${e.target.value}-BOM` })}
                slotProps={{ select: { native: true } }}
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Required Recipe Link ID"
                value={formData.recipeId}
                disabled
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Allocate Assembly Machine"
                value={formData.machineId}
                onChange={e => setFormData({ ...formData, machineId: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="MAC-MIX-01">Industrial Mixer Unit A</option>
                <option value="MAC-OVN-02">Tunnel Oven B Range</option>
                <option value="MAC-FFS-03">Automatic Form-Fill-Seal Packaging Line</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Target Quantity (Units)"
                value={formData.quantityPlanned}
                onChange={e => setFormData({ ...formData, quantityPlanned: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Assign Lead Shift Operator"
                value={formData.operatorId}
                onChange={e => setFormData({ ...formData, operatorId: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                {employees.filter(e => e.department === 'Production').map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.designation})</option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Reporting Quality Supervisor"
                value={formData.supervisorId}
                onChange={e => setFormData({ ...formData, supervisorId: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                {employees.filter(e => e.designation.includes('Supervisor') || e.department === 'Administration').map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Launch Date"
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCreateOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleCreateSubmit} variant="contained" color="secondary">
            Ignite Conveyor Ovens
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal: Complete & quality Audit */}
      <Dialog open={completeOpen} onClose={() => setCompleteOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>End Batch Quality & Spill Audit</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Good Yield Produced (Units)"
                value={completeForm.quantityProduced}
                onChange={e => setCompleteForm({ ...completeForm, quantityProduced: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Quality Rejected Units"
                value={completeForm.quantityRejected}
                onChange={e => setCompleteForm({ ...completeForm, quantityRejected: Number(e.target.value) })}
              />
            </Grid>
            {completeForm.quantityRejected > 0 && (
              <Grid size={{ xs: 12 }}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  label="Quality Rejection Reason/Anomaly Details"
                  value={completeForm.rejectReason}
                  onChange={e => setCompleteForm({ ...completeForm, rejectReason: e.target.value })}
                />
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <Divider sx={{ mb: 1.5 }} />
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: 'text.secondary' }}>Recorded Material Spillage & Scrap Waste</Typography>
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Scrap Category"
                    value={completeForm.wasteTracking[0].type}
                    onChange={e => {
                      const list = [...completeForm.wasteTracking];
                      list[0].type = e.target.value;
                      setCompleteForm({ ...completeForm, wasteTracking: list });
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    type="number"
                    label="Scrap Volume"
                    value={completeForm.wasteTracking[0].amount}
                    onChange={e => {
                      const list = [...completeForm.wasteTracking];
                      list[0].amount = Number(e.target.value);
                      setCompleteForm({ ...completeForm, wasteTracking: list });
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Unit"
                    value={completeForm.wasteTracking[0].unit}
                    disabled
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCompleteOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleCompleteSubmit} variant="contained" color="secondary">
            Publish Audit & Store Stock
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default Production;
