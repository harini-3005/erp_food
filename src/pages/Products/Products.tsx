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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MenuBookIcon from '@mui/icons-material/MenuBook';

import { productService } from '../../services/productService';
import { useNotifications } from '../../context/NotificationContext';
import { Product } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const Products: React.FC = () => {
  const { showToast } = useNotifications();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // States
  const [selectedBOMProduct, setSelectedBOMProduct] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    sku: '',
    category: 'Bakery Products',
    weight: 0.1,
    price: 0,
    cost: 0,
    mrp: 0,
    barcode: '',
    gst: 18,
    stock: 0,
    status: 'Active',
    recipe: []
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await productService.getAll();
      setProducts(res);
      if (selectedBOMProduct) {
        const found = res.find(p => p.id === selectedBOMProduct.id);
        setSelectedBOMProduct(found || null);
      }
    } catch (err) {
      showToast('Error loading corporate product catalog', 'error');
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
      sku: `SKU-BAK-${Math.floor(1000 + Math.random() * 9000)}`,
      category: 'Bakery Products',
      weight: 0.25,
      price: 65,
      cost: 25,
      mrp: 80,
      barcode: `EAN${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      gst: 18,
      stock: 120,
      status: 'Active',
      recipe: [
        { materialId: 'MAT-FLOUR', name: 'Patent Refined Wheat Flour (Maida)', quantityNeeded: 0.15, unit: 'kg' },
        { materialId: 'MAT-SUGAR', name: 'Refined White Sugar', quantityNeeded: 0.05, unit: 'kg' },
        { materialId: 'MAT-BUTTER', name: 'Pasteurized Butter Blend', quantityNeeded: 0.04, unit: 'kg' }
      ]
    });
    setFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({ ...product });
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await productService.delete(deleteId);
      showToast('Product parameters purged from active catalog.', 'success');
      setDeleteId(null);
      if (selectedBOMProduct?.id === deleteId) {
        setSelectedBOMProduct(null);
      }
      loadData();
    } catch (err) {
      showToast('Error deleting product', 'error');
    }
  };

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.sku || !formData.barcode || formData.price! < 0 || formData.cost! < 0) {
      showToast('Please specify valid product name, unique SKU, barcode, price, and baking cost details.', 'error');
      return;
    }

    try {
      if (editingId) {
        await productService.update(editingId, formData);
        showToast('Product settings updated.', 'success');
      } else {
        await productService.create(formData);
        showToast('New finished product catalog record added.', 'success');
      }
      setFormOpen(false);
      loadData();
    } catch (err) {
      showToast('Failed to save product configurations', 'error');
    }
  };

  const columns: DataColumn<Product>[] = [
    {
      id: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'name',
      label: 'Finished Product Name',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>{row.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>SKU: {row.sku}</Typography>
        </Box>
      )
    },
    { id: 'category', label: 'Category', sortable: true },
    {
      id: 'weight',
      label: 'Pack Weight',
      sortable: true,
      render: (row) => <Typography variant="body2">{row.weight.toFixed(2)} kg</Typography>
    },
    {
      id: 'price',
      label: 'B2B Price',
      sortable: true,
      render: (row) => <Typography variant="body1" sx={{ fontWeight: 500 }}>₹{row.price.toLocaleString()}</Typography>
    },
    {
      id: 'stock',
      label: 'Stock (Qty)',
      sortable: true,
      render: (row) => (
        <Typography variant="body1" sx={{ fontWeight: 600, color: row.stock < 100 ? 'warning.main' : 'inherit' }}>
          {row.stock.toLocaleString()} pcs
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

  if (loading) return <Loader message="Indexing finished goods and active recipe BOMs..." />;

  return (
    <Box id="products-catalog-view">
      <PageHeader
        title="Finished Products & Recipe BOMs"
        subtitle="Manage selling prices, EAN barcodes, tax parameters, and corresponding raw ingredient formulas (BOM)."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Products' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Register Product
          </Button>
        }
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: selectedBOMProduct ? 8 : 12 }}>
          <DataTable
            columns={columns}
            rows={products}
            searchField="name"
            searchPlaceholder="Search product list by name..."
            filterOptions={[
              { field: 'category', label: 'Category', options: ['Bakery Products', 'Beverages', 'Canned Goods', 'Confectionery'] },
              { field: 'status', label: 'Status', options: ['Active', 'Inactive'] }
            ]}
            actions={(row) => (
              <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                <IconButton size="small" color="primary" onClick={() => setSelectedBOMProduct(row)} title="Inspect BOM Recipe">
                  <MenuBookIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="secondary" onClick={() => handleOpenEdit(row)} title="Modify Settings">
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)} title="Purge Record">
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            )}
            exportModuleName="Products_Catalog"
            onImportSuccess={loadData}
          />
        </Grid>

        {/* Recipe / BOM Panel (Fulfills the industry-specific recipes suggestion) */}
        {selectedBOMProduct && (
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ position: 'sticky', top: '90px', border: '1px solid #CBD5E1' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h4" sx={{ fontSize: '1.125rem', fontWeight: 600 }}>Recipe Bill of Materials (BOM)</Typography>
                  <Button size="small" color="inherit" onClick={() => setSelectedBOMProduct(null)}>Close</Button>
                </Stack>
                <Divider sx={{ mb: 2 }} />

                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: 'secondary.main' }}>
                  {selectedBOMProduct.name}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                  SKU Code: {selectedBOMProduct.sku} • Configured for output unit: <b>1 finished piece</b>.
                </Typography>

                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5, color: 'text.primary' }}>
                  Required Ingredient Breakdown:
                </Typography>

                <Table size="small" sx={{ border: '1px solid #F1F5F9' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Ingredient</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }} align="right">Qty Needed</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedBOMProduct.recipe && selectedBOMProduct.recipe.length > 0 ? (
                      selectedBOMProduct.recipe.map((recipeItem, idx) => (
                        <TableRow key={idx}>
                          <TableCell sx={{ fontSize: '0.75rem' }}>{recipeItem.name}</TableCell>
                          <TableCell sx={{ fontSize: '0.75rem', fontWeight: 600 }} align="right">
                            {recipeItem.quantityNeeded} {recipeItem.unit}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={2} align="center" sx={{ py: 2 }}>
                          No recipe defined. Defauting to Maida compound base.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>

                <Box sx={{ bgcolor: '#F8FAFC', p: 2, borderRadius: 2, border: '1px solid #E2E8F0', mt: 3 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.725rem' }}>
                    Note: Adjusting values of recipe BOM will automatically reflect in warehouse material deductions when starting production batches.
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Forms Modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{editingId ? 'Modify Product Specifications' : 'Onboard New Product Record'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Product Display Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Product SKU Identifier"
                value={formData.sku}
                onChange={e => setFormData({ ...formData, sku: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Product Category"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Bakery Products">Bakery Products (Biscuits, Cookies)</option>
                <option value="Beverages">Beverages (Bottled, Syrups)</option>
                <option value="Confectionery">Confectionery (Candies, Chocolate Blocks)</option>
                <option value="Sauces & Jams">Sauces & Jams (Spreads, Purees)</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Net Weight per unit (kg)"
                value={formData.weight}
                onChange={e => setFormData({ ...formData, weight: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Finished Selling Price (₹)"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Baking Production Cost (₹)"
                value={formData.cost}
                onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Maximum Retail Price MRP (₹)"
                value={formData.mrp}
                onChange={e => setFormData({ ...formData, mrp: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Barcode String (EAN-13)"
                value={formData.barcode}
                onChange={e => setFormData({ ...formData, barcode: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Applied GST Slab (%)"
                value={formData.gst}
                onChange={e => setFormData({ ...formData, gst: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                type="number"
                label="Current Finished Stock"
                value={formData.stock}
                onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Catalog Status"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Active">Active (In Production)</option>
                <option value="Inactive">Inactive (Suspended)</option>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleFormSubmit} variant="contained" color="secondary">
            {editingId ? 'Save Parameters' : 'Register Product'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Deregister Finished Product SKU"
        message="Are you sure you want to delete this finished product configuration from active index catalogs? Doing so will break previous transaction ledger matches."
        confirmText="Confirm Purge SKU"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};
export default Products;
