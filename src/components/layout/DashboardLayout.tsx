/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Box, CssBaseline, Snackbar, Alert } from '@mui/material';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useNotifications } from '../../context/NotificationContext';

const DRAWER_WIDTH = 260;

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast, closeToast } = useNotifications();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFC' }} id="dashboard-layout-main-wrapper">
      <CssBaseline />
      
      {/* Topbar Navigation Bar Header */}
      <Topbar onDrawerToggle={handleDrawerToggle} />

      {/* Sidebar Navigation Panel Drawer */}
      <Sidebar
        mobileOpen={mobileOpen}
        onDrawerToggle={handleDrawerToggle}
        drawerWidth={DRAWER_WIDTH}
      />

      {/* Core Page Content Area Wrapper */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          px: { xs: 2, sm: 3 },
          pb: { xs: 2, sm: 3 },
          width: { lg: `calc(100% - ${DRAWER_WIDTH}px)` },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          pt: '88px', // spacing to keep below sticky topbar
        }}
      >
        <Box sx={{ flexGrow: 1 }} id="page-content-viewport">
          {children}
        </Box>
      </Box>

      {/* Unified Toaster Toast message center */}
      {toast && (
        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={closeToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={closeToast} severity={toast.type} variant="filled" sx={{ width: '100%' }}>
            {toast.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
};
export default DashboardLayout;
