/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid
} from '@mui/material';

// Icons
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import HistoryIcon from '@mui/icons-material/History';

import { inventoryService } from '../../services/inventoryService';
import { rawMaterialService } from '../../services/rawMaterialService';
import { useNotifications } from '../../context/NotificationContext';
import { InventoryValuation, StockMovement, RawMaterial } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';

export const Inventory: React.FC = () => {
  const { showToast } = useNotifications();
  const [loading, setLoading] = useState(true);

  // States
  const [valuation, setValuation] = useState<InventoryValuation | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);

  // Dialog states
  const [transferOpen, setTransferOpen] = useState(false);
  const [writeOffOpen, setWriteOffOpen] = useState(false);

  // Forms states
  const [transferForm, setTransferForm] = useState({
    materialId: '',
    quantity: 10,
    from: 'Warehouse A (Dry Goods)',
    to: 'Warehouse C (Cold Storage)'
  });

  const [writeOffForm, setWriteOffForm] = useState({
    materialId: '',
    quantity: 5,
    reason: 'Water spillage / bag split'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [valRes, movRes, matRes] = await Promise.all([
        inventoryService.getValuationSummary(),
        inventoryService.getStockMovements(),
        rawMaterialService.getAll()
      ]);

      setValuation(valRes);
      setMovements(movRes.slice(0, 10)); // Top 10 auditing rows
      setMaterials(matRes);

      if (matRes.length > 0) {
        setTransferForm(prev => ({ ...prev, materialId: matRes[0].id }));
        setWriteOffForm(prev => ({ ...prev, materialId: matRes[0].id }));
      }
    } catch (e) {
      showToast('Error syncing warehouse inventory ledgers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTransferSubmit = async () => {
    if (transferForm.quantity <= 0) {
      showToast('Please specify a positive transfer quantity.', 'error');
      return;
    }

    try {
      const mat = materials.find(m => m.id === transferForm.materialId);
      if (!mat || mat.quantity < transferForm.quantity) {
        showToast('Insufficient ingredient stock in designated bin.', 'error');
        return;
      }

      await inventoryService.transferStock(
        transferForm.materialId,
        transferForm.quantity,
        transferForm.from,
        transferForm.to
      );

      showToast('Inter-warehouse material route logged successfully.', 'success');
      setTransferOpen(false);
      loadData();
    } catch (e) {
      showToast('Failed to record stock routing', 'error');
    }
  };

  const handleWriteOffSubmit = async () => {
    if (writeOffForm.quantity <= 0 || !writeOffForm.reason) {
      showToast('Please provide positive quantity and damage justification.', 'error');
      return;
    }

    try {
      const mat = materials.find(m => m.id === writeOffForm.materialId);
      if (!mat || mat.quantity < writeOffForm.quantity) {
        showToast('Insufficient active inventory to execute write-off.', 'error');
        return;
      }

      await inventoryService.writeOffDamaged(
        writeOffForm.materialId,
        writeOffForm.quantity,
        writeOffForm.reason
      );

      showToast('Damaged/Spoiled ingredients written off. Compliance ledger updated.', 'success');
      setWriteOffOpen(false);
      loadData();
    } catch (e) {
      showToast('Failed to write off damaged stock', 'error');
    }
  };

  if (loading || !valuation) return <Loader message="Analyzing food safety stock and storage logs..." />;

  return (
    <Box id="inventory-control-view">
      <PageHeader
        title="Inventory Valuation & Control"
        subtitle="Manage stock levels, physical verification checks, write-offs, and inter-warehouse dispatch logs."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Inventory' }]}
        actions={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<SwapHorizIcon />}
              onClick={() => setTransferOpen(true)}
            >
              Transfer Warehouse Stock
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<RemoveCircleIcon />}
              onClick={() => setWriteOffOpen(true)}
            >
              Write-Off Damaged
            </Button>
          </Stack>
        }
      />

      {/* Grid 1: Valuation overview summary cards */}
      <Grid container spacing={3} sx={{ mb: 4 }} id="inventory-summary-cards">
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ borderLeft: '5px solid #0F172A' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Total Assets Valuation</Typography>
              <Typography variant="h3" sx={{ mt: 1, fontSize: '1.75rem', fontWeight: 700 }}>
                ₹{valuation.totalValuation.toLocaleString()}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                Raw: ₹{valuation.rawValuation.toLocaleString()} • Finished: ₹{valuation.productValuation.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ borderLeft: '5px solid #0284C7' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Ingredient Materials Tracked</Typography>
              <Typography variant="h3" sx={{ mt: 1, fontSize: '1.75rem', fontWeight: 700 }}>
                {valuation.totalRawItems} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>SKUs</span>
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                Spread across 4 custom climate zones
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ borderLeft: '5px solid #10B981' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Finished Products</Typography>
              <Typography variant="h3" sx={{ mt: 1, fontSize: '1.75rem', fontWeight: 700 }}>
                {valuation.totalProducts} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>SKUs</span>
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                Active in distribution marketplaces
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grid 2: Storage Allocations list on left, recent movements audit on right */}
      <Grid container spacing={3}>
        {/* Storage warehouses list */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center' }}>
                <WarehouseIcon sx={{ mr: 1, color: 'text.secondary' }} /> Storage Warehouse Layouts
              </Typography>
              <Stack spacing={2}>
                <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#FFFFFF' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>Warehouse A (Dry Goods)</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 0.5 }}>
                    Contents: Wheat flours, fine sugars, printed cardboard cartons. Ambient climate.
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.main', fontSize: '0.8rem', mt: 1 }}>
                    Valuation: ₹{(valuation.rawValuation * 0.45).toFixed(0)}
                  </Typography>
                </Card>

                <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#FFFFFF' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>Warehouse B (Liquid/Oils)</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 0.5 }}>
                    Contents: Palm oils, syrups, essence drums. Liquid level tracking enabled.
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.main', fontSize: '0.8rem', mt: 1 }}>
                    Valuation: ₹{(valuation.rawValuation * 0.30).toFixed(0)}
                  </Typography>
                </Card>

                <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#FFFFFF' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>Warehouse C (Cold Storage)</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 0.5 }}>
                    Contents: Butter, dairy solids, chocolate flavor compound. Controlled temperature 4°C.
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.main', fontSize: '0.8rem', mt: 1 }}>
                    Valuation: ₹{(valuation.rawValuation * 0.25).toFixed(0)}
                  </Typography>
                </Card>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent stock movements log list */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center' }}>
                <HistoryIcon sx={{ mr: 1, color: 'text.secondary' }} /> Inventory Movement Audit Log
              </Typography>
              <List sx={{ p: 0 }}>
                {movements.map((mov) => (
                  <React.Fragment key={mov.id}>
                    <ListItem sx={{ px: 0, py: 1.5, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <ListItemText
                        primary={<Typography sx={{ fontSize: '0.85rem', fontWeight: 600 }}>{`${mov.name} - ${mov.type}`}</Typography>}
                        secondary={<Typography variant="body2" sx={{ fontSize: '0.725rem', color: 'text.secondary' }}>{`Lot Ref: ${mov.materialIdOrProductId || 'N/A'} • Timestamp: ${mov.date}`}</Typography>}
                      />
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity} {mov.unit}
                        </Typography>
                        <StatusChip status={mov.type} />
                      </Box>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Modal: Transfer Stock */}
      <Dialog open={transferOpen} onClose={() => setTransferOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Inter-Warehouse Material Stock Route</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Select Material"
              value={transferForm.materialId}
              onChange={e => setTransferForm({ ...transferForm, materialId: e.target.value })}
              slotProps={{ select: { native: true } }}
            >
              {materials.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.quantity} {m.unit} available)
                </option>
              ))}
            </TextField>

            <TextField
              required
              fullWidth
              size="small"
              type="number"
              label="Quantity to Route"
              value={transferForm.quantity}
              onChange={e => setTransferForm({ ...transferForm, quantity: Number(e.target.value) })}
            />

            <TextField
              select
              fullWidth
              size="small"
              label="Source Warehouse Location"
              value={transferForm.from}
              onChange={e => setTransferForm({ ...transferForm, from: e.target.value })}
              slotProps={{ select: { native: true } }}
            >
              <option value="Warehouse A (Dry Goods)">Warehouse A (Dry Goods)</option>
              <option value="Warehouse B (Liquid/Oils)">Warehouse B (Liquid/Oils)</option>
              <option value="Warehouse C (Cold Storage)">Warehouse C (Cold Storage)</option>
              <option value="Warehouse D (Packaging)">Warehouse D (Packaging)</option>
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="Target Storage Zone"
              value={transferForm.to}
              onChange={e => setTransferForm({ ...transferForm, to: e.target.value })}
              slotProps={{ select: { native: true } }}
            >
              <option value="Warehouse C (Cold Storage)">Warehouse C (Cold Storage)</option>
              <option value="Warehouse A (Dry Goods)">Warehouse A (Dry Goods)</option>
              <option value="Kitchen Mixing Room A">Kitchen Mixing Room A</option>
              <option value="Baking Packing Line">Baking Packing Line</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setTransferOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleTransferSubmit} variant="contained" color="secondary">
            Execute Transfer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal: Write-Off Damaged */}
      <Dialog open={writeOffOpen} onClose={() => setWriteOffOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Damaged Stock Write-Off Register</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Select Material"
              value={writeOffForm.materialId}
              onChange={e => setWriteOffForm({ ...writeOffForm, materialId: e.target.value })}
              slotProps={{ select: { native: true } }}
            >
              {materials.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.quantity} {m.unit} available)
                </option>
              ))}
            </TextField>

            <TextField
              required
              fullWidth
              size="small"
              type="number"
              label="Damaged Quantity to Write-Off"
              value={writeOffForm.quantity}
              onChange={e => setWriteOffForm({ ...writeOffForm, quantity: Number(e.target.value) })}
            />

            <TextField
              required
              fullWidth
              size="small"
              label="Damage/Spoilage Cause"
              value={writeOffForm.reason}
              onChange={e => setWriteOffForm({ ...writeOffForm, reason: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setWriteOffOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleWriteOffSubmit} variant="contained" color="error">
            Confirm Spoilage Write-Off
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default Inventory;
