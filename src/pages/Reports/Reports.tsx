/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Stack,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material';

// Icons
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import GridOnIcon from '@mui/icons-material/GridOn';
import PrintIcon from '@mui/icons-material/Print';
import DateRangeIcon from '@mui/icons-material/DateRange';

// Recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

import { reportService } from '../../services/reportService';
import { useNotifications } from '../../context/NotificationContext';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';

export const Reports: React.FC = () => {
  const { showToast } = useNotifications();
  const [loading, setLoading] = useState(true);

  // States
  const [reportData, setReportData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'sales' | 'production' | 'waste'>('sales');

  const COLORS = ['#0F172A', '#0284C7', '#F59E0B', '#EF4444', '#10B981'];

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await reportService.getSummaryMetrics();
      setReportData(data);
    } catch (e) {
      showToast('Error generating summary metrics reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExport = async (format: 'pdf' | 'excel', docName: string) => {
    try {
      if (format === 'pdf') {
        const res = await reportService.exportToPDF(docName);
        showToast(`Document Generated: ${res.fileName}`, 'success');
      } else {
        const res = await reportService.exportToExcel(docName);
        showToast(`Sheet Generated: ${res.fileName}`, 'success');
      }
    } catch (e) {
      showToast('Export compilation aborted', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !reportData) return <Loader message="Generating corporate financial & baking scrap statements..." />;

  return (
    <Box id="reports-module-view">
      {/* Page Header */}
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }} className="no-print">
        <Box>
          <Typography variant="h2" sx={{ fontSize: '1.5rem', fontWeight: 700 }}>
            Executive Reports & Audits
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Consolidate sales turnovers, factory waste parameters, and OEE performance margins.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" color="inherit" startIcon={<PrintIcon />} onClick={handlePrint}>
            Print Statement
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<PictureAsPdfIcon />} onClick={() => handleExport('pdf', 'Financial_Yield_Q2_Report')}>
            Export PDF
          </Button>
          <Button variant="contained" color="secondary" startIcon={<GridOnIcon />} onClick={() => handleExport('excel', 'Financial_Yield_Q2_Report')}>
            Download Excel
          </Button>
        </Stack>
      </Stack>

      {/* Tabs Row */}
      <Stack direction="row" spacing={1.5} sx={{ mb: 3 }} className="no-print" id="reports-tab-menu">
        <Button
          variant={activeTab === 'sales' ? 'contained' : 'outlined'}
          color={activeTab === 'sales' ? 'secondary' : 'inherit'}
          onClick={() => setActiveTab('sales')}
        >
          B2B Sales Turnover
        </Button>
        <Button
          variant={activeTab === 'production' ? 'contained' : 'outlined'}
          color={activeTab === 'production' ? 'secondary' : 'inherit'}
          onClick={() => setActiveTab('production')}
        >
          OEE Production & Rejection
        </Button>
        <Button
          variant={activeTab === 'waste' ? 'contained' : 'outlined'}
          color={activeTab === 'waste' ? 'secondary' : 'inherit'}
          onClick={() => setActiveTab('waste')}
        >
          Scrap & Ingredient Waste
        </Button>
      </Stack>

      {/* 1. Dynamic Tab: Sales turnover reports */}
      {activeTab === 'sales' && (
        <Grid container spacing={3} id="sales-report-layout">
          {/* Chart card */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2 }}>
                  Monthly Sales Volume Analysis
                </Typography>
                <Box sx={{ height: 300, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.monthlySales} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <ChartTooltip formatter={(val) => [`₹${val.toLocaleString()}`, 'B2B Sales']} />
                      <Bar dataKey="sales" fill="#0284C7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* KPI and Table */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Total Turnovers Registered</Typography>
                <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.75rem', fontWeight: 700, color: 'secondary.main' }}>
                  ₹{reportData.financials.salesTurnover.toLocaleString()}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  Net Margin: ₹{reportData.financials.profitMargin.toLocaleString()} (After Ingredient deduction)
                </Typography>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" sx={{ fontSize: '0.9rem', fontWeight: 600, mb: 1.5 }}>
                  Wholesaler Outstanding Statements
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontSize: '0.725rem' }}>Client</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem' }} align="right">Receivables</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportData.outstandingClients.map((client: any, idx: number) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontSize: '0.725rem' }}>{client.name}</TableCell>
                        <TableCell sx={{ fontSize: '0.725rem', fontWeight: 600, color: 'error.main' }} align="right">
                          ₹{client.outstanding.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* 2. Dynamic Tab: Production OEE and Rejection report */}
      {activeTab === 'production' && (
        <Grid container spacing={3} id="production-report-layout">
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2 }}>
                  OEE Machine Operating Efficiencies
                </Typography>
                <Box sx={{ height: 300, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.machineryOEE} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <ChartTooltip formatter={(val) => [`${val}%`, 'OEE Factor']} />
                      <Bar dataKey="efficiency" fill="#0F172A" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Target Output vs Actual Yield</Typography>
                <Typography variant="h3" sx={{ mt: 0.5, fontSize: '1.75rem', fontWeight: 700 }}>
                  98.1% <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Yield Efficiency</span>
                </Typography>
                <Typography variant="body2" sx={{ color: 'success.main', mt: 0.5, fontWeight: 500 }}>
                  Rejected: {reportData.productionStats.rejectedUnits.toLocaleString()} units (1.9% reject factor)
                </Typography>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h4" sx={{ fontSize: '0.9rem', fontWeight: 600, mb: 1.5 }}>
                  Oven Quality Anomaly Logs
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontSize: '0.725rem' }}>Batch</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem' }}>Anomalies Recorded</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem' }} align="right">Rejects</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontSize: '0.725rem', fontWeight: 600 }}>BAT-001</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem' }}>Uneven baking, caramelized crusts</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem', color: 'error.main', fontWeight: 600 }} align="right">15 pcs</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '0.725rem', fontWeight: 600 }}>BAT-003</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem' }}>Weight variance on flow packaging</TableCell>
                      <TableCell sx={{ fontSize: '0.725rem', color: 'error.main', fontWeight: 600 }} align="right">35 pcs</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* 3. Dynamic Tab: Spoilage Scrap and Ingredient Waste */}
      {activeTab === 'waste' && (
        <Grid container spacing={3} id="waste-report-layout">
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent>
                <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2 }}>
                  Material Spillage & Scrap Waste Breakdown
                </Typography>
                <Box sx={{ height: 280, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reportData.wasteSlices}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {reportData.wasteSlices.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip formatter={(val) => [`${val} kg`, 'Scrap Weight']} />
                      <Legend verticalAlign="bottom" align="center" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h4" sx={{ fontSize: '0.9rem', fontWeight: 600, mb: 1.5 }}>
                  Food Spoilage Logs (Damaged / Expired)
                </Typography>
                <Stack spacing={2}>
                  <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#FFFFFF' }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Expired Chocolate Essence (5 Liters)</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.725rem', mt: 0.5 }}>
                      Date: July 1, 2026 • Reason: Passed best before date on label. Discarded in compliance with FSSAI regulations.
                    </Typography>
                  </Card>
                  <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#FFFFFF' }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>Spilled Palm Oil (12 Liters)</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.725rem', mt: 0.5 }}>
                      Date: June 28, 2026 • Reason: Valve leakage on transport canister A. Remediated immediately.
                    </Typography>
                  </Card>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};
export default Reports;
