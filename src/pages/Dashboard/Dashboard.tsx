/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Avatar
} from '@mui/material';

// Icons
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import WarningIcon from '@mui/icons-material/Warning';
import SpeedIcon from '@mui/icons-material/Speed';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertChartIcon from '@mui/icons-material/InsertChart';

// Recharts
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from 'recharts';

import { dashboardService } from '../../services/dashboardService';
import { productionService } from '../../services/productionService';
import { productService } from '../../services/productService';
import { employeeService } from '../../services/employeeService';
import { orderService } from '../../services/orderService';
import { reportService } from '../../services/reportService';
import { useNotifications } from '../../context/NotificationContext';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ProductionBatch, Product, Employee } from '../../types';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  // Metrics state
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);

  // Recent tables state
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentBatches, setRecentBatches] = useState<ProductionBatch[]>([]);

  // Dialog state for Start Production
  const [productionDialogOpen, setProductionDialogOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [operators, setOperators] = useState<Employee[]>([]);
  
  // New Production state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [plannedQty, setPlannedQty] = useState(5000);
  const [machine, setMachine] = useState('MAC-MIX-01');

  const COLORS = ['#0F172A', '#0284C7', '#F59E0B', '#10B981'];

  const loadData = async () => {
    try {
      setLoading(true);
      const [kpiRes, anaRes, ordersRes, batchesRes, prodRes, empRes] = await Promise.all([
        dashboardService.getKPIs(),
        dashboardService.getAnalyticsData(),
        orderService.getAll(),
        productionService.getBatches(),
        productService.getAll(),
        employeeService.getAll()
      ]);

      setKpis(kpiRes);
      setAnalytics(anaRes);
      setRecentOrders(ordersRes.slice(0, 4));
      setRecentBatches(batchesRes.slice(0, 4));
      setProducts(prodRes);
      setOperators(empRes.filter(e => e.department === 'Production'));

      if (prodRes.length > 0) {
        setSelectedProductId(prodRes[0].id);
      }
    } catch (err) {
      console.error('Failed to load dashboard', err);
      showToast('Error loading dashboard analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartProductionSubmit = async () => {
    if (!selectedProductId || plannedQty <= 0) {
      showToast('Please provide valid product and quantity details', 'error');
      return;
    }

    try {
      const prod = products.find(p => p.id === selectedProductId);
      const op = operators[0] || { id: 'EMP-006', name: 'Suresh Patil' };
      
      const newBatch: Partial<ProductionBatch> = {
        productId: selectedProductId,
        productName: prod?.name || 'Unknown Item',
        recipeId: `${selectedProductId}-BOM`,
        date: new Date().toISOString().slice(0, 10),
        operatorId: op.id,
        operatorName: op.name,
        supervisorId: 'EMP-004',
        supervisorName: 'Vikram Singh',
        machineId: machine,
        machineName: machine === 'MAC-MIX-01' ? 'Industrial Mixer Unit A' : 'Tunnel Oven B Range',
        quantityPlanned: plannedQty,
        quantityProduced: 0,
        quantityRejected: 0,
        efficiency: 0,
        status: 'In Progress',
        wasteTracking: []
      };

      await productionService.createBatch(newBatch);
      showToast(`Batch production run successfully initialized. Recipe materials deducted.`, 'success');
      setProductionDialogOpen(false);
      loadData(); // refresh metrics & tables
    } catch (err: any) {
      showToast(`Failed to initiate production: ${err.message}`, 'error');
    }
  };

  const handleExportQuickReport = async (format: 'pdf' | 'excel') => {
    try {
      if (format === 'pdf') {
        const res = await reportService.exportToPDF('Dashboard_Summary');
        showToast(`Downloaded: ${res.fileName}`, 'success');
      } else {
        const res = await reportService.exportToExcel('Dashboard_Summary');
        showToast(`Downloaded: ${res.fileName}`, 'success');
      }
    } catch (e) {
      showToast('Failed to compile summary report', 'error');
    }
  };

  if (loading || !kpis || !analytics) {
    return <Loader message="Compiling real-time Food ERP analytics..." height="80vh" />;
  }

  return (
    <Box id="dashboard-core-view">
      {/* Upper Title Row */}
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h2" sx={{ fontSize: '1.5rem', fontWeight: 700, color: 'text.primary' }}>
            System Overview Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Operational Control Desk • Today is July 7, 2026
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<PictureAsPdfIcon />}
            onClick={() => handleExportQuickReport('pdf')}
          >
            PDF Summary
          </Button>
          <Button
            size="small"
            variant="contained"
            color="secondary"
            startIcon={<InsertChartIcon />}
            onClick={() => handleExportQuickReport('excel')}
          >
            Export Sheet
          </Button>
        </Stack>
      </Stack>

      {/* 1. 3x3 KPI Stats Cards Grid */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }} id="kpi-cards-container">
        {/* Row 1 */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Today's Production</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    {kpis.productionToday.toLocaleString()} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>units</span>
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(2, 132, 199, 0.1)', color: '#0284C7' }}>
                  <PrecisionManufacturingIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'success.main', mt: 1, display: 'flex', alignItems: 'center', fontWeight: 600 }}>
                <TrendingUpIcon fontSize="small" sx={{ mr: 0.5 }} /> +4.2% from yesterday
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Monthly Production</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    {kpis.productionMonthly.toLocaleString()} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>units</span>
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(15, 23, 42, 0.1)', color: '#0F172A' }}>
                  <SpeedIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, fontWeight: 500 }}>
                Current target progress: 42%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>B2B Sales Revenue</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    ₹{(kpis.revenue).toLocaleString()}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(16, 185, 129, 0.1)', color: '#10B981' }}>
                  <AttachMoneyIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'success.main', mt: 1, display: 'flex', alignItems: 'center', fontWeight: 600 }}>
                <TrendingUpIcon fontSize="small" sx={{ mr: 0.5 }} /> +12.5% vs last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Pending Orders</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    {kpis.pendingOrdersCount} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Active</span>
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B' }}>
                  <ShoppingBagIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'warning.main', mt: 1, fontWeight: 500 }}>
                Awaiting logistics dispatch
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Row 2 */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Today's Dispatches</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    {kpis.todayDispatched} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>trips</span>
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(2, 132, 199, 0.1)', color: '#0284C7' }}>
                  <LocalShippingIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, fontWeight: 500 }}>
                Delivery success rate: 100%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Total Stock Value</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    ₹{kpis.totalInventoryValue.toLocaleString()}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(15, 23, 42, 0.1)', color: '#0F172A' }}>
                  <WarehouseIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, fontWeight: 500 }}>
                Raw: 40% • Finished: 60%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Low Stock Alerts</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700, color: kpis.lowStockCount > 0 ? 'error.main' : 'inherit' }}>
                    {kpis.lowStockCount} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>ingredients</span>
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: kpis.lowStockCount > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.1)', color: kpis.lowStockCount > 0 ? '#EF4444' : '#0F172A' }}>
                  <WarningIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: kpis.lowStockCount > 0 ? 'error.main' : 'text.secondary', mt: 1, fontWeight: 600 }}>
                {kpis.lowStockCount > 0 ? 'Urgent procurement needed' : 'Safe stock reserves'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Machine Efficiency</Typography>
                  <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.5rem', fontWeight: 700 }}>
                    {kpis.productionEfficiency.toFixed(1)}%
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(16, 185, 129, 0.1)', color: '#10B981' }}>
                  <SpeedIcon />
                </Avatar>
              </Stack>
              <Typography variant="body2" sx={{ color: 'success.main', mt: 1, fontWeight: 500 }}>
                Operating at optimal capacity
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 2. Analytical Interactive Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }} id="analytics-charts-grid">
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2, color: 'text.primary' }}>
                B2B sales Performance Trend (FY 2026)
              </Typography>
              <Box sx={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.salesMonthly} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <ChartTooltip formatter={(val) => [`₹${val.toLocaleString()}`, 'Sales']} />
                    <Area type="monotone" dataKey="sales" stroke="#0284C7" strokeWidth={2.5} fillOpacity={1} fill="url(#salesGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2, color: 'text.primary' }}>
                Inventory Valuation Breakdown
              </Typography>
              <Box sx={{ height: 260, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.inventoryCategories}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {analytics.inventoryCategories.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip formatter={(val) => [`₹${Number(val).toLocaleString()}`, 'Valuation']} />
                    <Legend
                      verticalAlign="bottom"
                      align="center"
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '10px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 3. Bottom Row: Quick Actions and Live Tables */}
      <Grid container spacing={3} id="recent-logs-actions-grid">
        {/* Left: Quick Actions Desk */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2, color: 'text.primary' }}>
                ERP Quick Action Desk
              </Typography>
              <Stack spacing={1.5}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<PlayArrowIcon />}
                  onClick={() => setProductionDialogOpen(true)}
                  sx={{ py: 1.25, justifyContent: 'flex-start', px: 2 }}
                >
                  Start Batch Production
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/orders')}
                  sx={{ py: 1.25, justifyContent: 'flex-start', px: 2 }}
                >
                  Create Sales / PO Order
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/products')}
                  sx={{ py: 1.25, justifyContent: 'flex-start', px: 2 }}
                >
                  Manage Product Catalog
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/suppliers')}
                  sx={{ py: 1.25, justifyContent: 'flex-start', px: 2 }}
                >
                  Register New Supplier
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/employees')}
                  sx={{ py: 1.25, justifyContent: 'flex-start', px: 2 }}
                >
                  Onboard Employee
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Recent Orders & Batches lists */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Grid container spacing={3}>
            {/* Recent Orders */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1.5, color: 'text.primary' }}>
                    Active Sales Orders
                  </Typography>
                  <List sx={{ p: 0 }}>
                    {recentOrders.filter(o => o.type === 'Sales').map((order) => (
                      <React.Fragment key={order.id}>
                        <ListItem sx={{ px: 0, py: 1, display: 'flex', justifyContent: 'space-between' }}>
                          <ListItemText
                            primary={<Typography sx={{ fontSize: '0.825rem', fontWeight: 600 }}>{order.customerName}</Typography>}
                            secondary={<Typography sx={{ fontSize: '0.725rem', color: 'text.secondary' }}>{`ID: ${order.id} • Date: ${order.date}`}</Typography>}
                          />
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.825rem' }}>
                              ₹{order.totalAmount.toLocaleString()}
                            </Typography>
                            <StatusChip status={order.orderStatus} />
                          </Box>
                        </ListItem>
                        <Divider />
                      </React.Fragment>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>

            {/* Active Production Batches */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1.5, color: 'text.primary' }}>
                    Recent Manufacturing Runs
                  </Typography>
                  <List sx={{ p: 0 }}>
                    {recentBatches.map((batch) => (
                      <React.Fragment key={batch.id}>
                        <ListItem sx={{ px: 0, py: 1, display: 'flex', justifyContent: 'space-between' }}>
                          <ListItemText
                            primary={<Typography sx={{ fontSize: '0.825rem', fontWeight: 600 }}>{batch.productName}</Typography>}
                            secondary={<Typography sx={{ fontSize: '0.725rem', color: 'text.secondary' }}>{`Batch: ${batch.id} • Machine: ${batch.machineName}`}</Typography>}
                          />
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.825rem' }}>
                              {batch.quantityProduced > 0 ? `${batch.quantityProduced.toLocaleString()} units` : 'Planned...'}
                            </Typography>
                            <StatusChip status={batch.status} />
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
        </Grid>
      </Grid>

      {/* Dynamic Modal Dialog for Start Production Run */}
      <Dialog
        open={productionDialogOpen}
        onClose={() => setProductionDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Start Food Batch Production Run</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            This action creates a new work order batch, allocates a machine, and dynamically deducts recipe ingredient ratios from the respective warehouses.
          </Typography>
          <Stack spacing={2.5}>
            <TextField
              select
              fullWidth
              label="Select Finished Product"
              value={selectedProductId}
              onChange={e => setSelectedProductId(e.target.value)}
              slotProps={{ select: { native: true } }}
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (In stock: {p.stock.toLocaleString()})
                </option>
              ))}
            </TextField>

            <TextField
              fullWidth
              type="number"
              label="Target Output Quantity (Units)"
              value={plannedQty}
              onChange={e => setPlannedQty(Number(e.target.value))}
            />

            <TextField
              select
              fullWidth
              label="Allocate Processing Assembly"
              value={machine}
              onChange={e => setMachine(e.target.value)}
              slotProps={{ select: { native: true } }}
            >
              <option value="MAC-MIX-01">Industrial Mixer Unit A (Bakery Preps)</option>
              <option value="MAC-OVN-02">Tunnel Oven B Range (Baking Lines)</option>
              <option value="MAC-FFS-03">Automatic Form-Fill-Seal Packaging Line</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setProductionDialogOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleStartProductionSubmit} variant="contained" color="secondary">
            Launch Run
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default Dashboard;
