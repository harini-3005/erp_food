/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Chip,
  MenuItem,
  TextField,
  Stack
} from '@mui/material';

// Material Icons
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import GrainIcon from '@mui/icons-material/Grain';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import CategoryIcon from '@mui/icons-material/Category';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ReceiptIcon from '@mui/icons-material/Receipt';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';

import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface SidebarProps {
  mobileOpen: boolean;
  onDrawerToggle: () => void;
  drawerWidth: number;
}

interface SidebarItem {
  text: string;
  path: string;
  icon: React.ReactNode;
  allowedRoles: UserRole[];
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { text: 'Dashboard', path: '/dashboard', icon: <DashboardIcon />, allowedRoles: ['Admin', 'Production Manager', 'Inventory Manager', 'Purchase Manager', 'Sales Manager', 'HR', 'Supervisor', 'Operator'] },
  { text: 'Employee Module', path: '/employees', icon: <PeopleIcon />, allowedRoles: ['Admin', 'HR'] },
  { text: 'Supplier Module', path: '/suppliers', icon: <LocalShippingIcon />, allowedRoles: ['Admin', 'Purchase Manager', 'Inventory Manager'] },
  { text: 'Raw Materials', path: '/raw-materials', icon: <GrainIcon />, allowedRoles: ['Admin', 'Inventory Manager', 'Purchase Manager'] },
  { text: 'Inventory Controls', path: '/inventory', icon: <WarehouseIcon />, allowedRoles: ['Admin', 'Inventory Manager', 'Production Manager'] },
  { text: 'Product Catalog', path: '/products', icon: <CategoryIcon />, allowedRoles: ['Admin', 'Sales Manager', 'Production Manager'] },
  { text: 'Production Planner', path: '/production', icon: <PrecisionManufacturingIcon />, allowedRoles: ['Admin', 'Production Manager', 'Supervisor', 'Operator'] },
  { text: 'Customers B2B', path: '/customers', icon: <StorefrontIcon />, allowedRoles: ['Admin', 'Sales Manager'] },
  { text: 'Orders & Billing', path: '/orders', icon: <ReceiptIcon />, allowedRoles: ['Admin', 'Sales Manager', 'Purchase Manager', 'Inventory Manager'] },
  { text: 'Reports & Analytics', path: '/reports', icon: <BarChartIcon />, allowedRoles: ['Admin', 'Production Manager', 'Inventory Manager', 'Sales Manager', 'HR'] },
  { text: 'System Settings', path: '/settings', icon: <SettingsIcon />, allowedRoles: ['Admin'] }
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onDrawerToggle, drawerWidth }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state: authState, updateUserRole } = useAuth();
  
  const userRole = authState.user?.role || 'Admin';

  const handleNavigation = (path: string) => {
    navigate(path);
    if (mobileOpen) {
      onDrawerToggle();
    }
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateUserRole(e.target.value as UserRole);
  };

  const content = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#0F172A', color: '#F1F5F9' }}>
      {/* Brand Header */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <RestaurantMenuIcon sx={{ color: '#38BDF8', fontSize: '2rem' }} />
        <Box>
          <Typography variant="h4" sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '1.125rem', letterSpacing: '0.5px' }}>
            HARVEST ERP
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 600 }}>
            Food Manufacturing
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: '#334155' }} />

      {/* Nav List */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 700, fontSize: '0.65rem', textTransform: 'uppercase', px: 2, mb: 1, letterSpacing: '1px' }}>
          CORE MODULES
        </Typography>
        <List sx={{ p: 0 }}>
          {SIDEBAR_ITEMS.map((item) => {
            const isAllowed = item.allowedRoles.includes(userRole);
            const isSelected = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            
            if (!isAllowed) return null;

            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    borderRadius: '6px',
                    py: 1,
                    px: 2,
                    bgcolor: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                    borderLeft: isSelected ? '3px solid #38BDF8' : '3px solid transparent',
                    color: isSelected ? '#38BDF8' : '#94A3B8',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 0.04)',
                      color: '#FFFFFF',
                      '& .MuiListItemIcon-root': {
                        color: '#FFFFFF',
                      }
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 32,
                      color: isSelected ? '#38BDF8' : '#64748B',
                      fontSize: '1.25rem'
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: '0.825rem', fontWeight: isSelected ? 600 : 500 }}>{item.text}</Typography>}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Interactive Role Simulator Widget (Enterprise Evaluation Ready) */}
      <Box sx={{ p: 2, bgcolor: '#1E293B', borderTop: '1px solid #334155' }}>
        <Stack spacing={1.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.7rem', fontWeight: 600 }}>
              RBAC Simulator:
            </Typography>
            <Chip label={userRole} size="small" color="secondary" sx={{ height: '18px', fontSize: '0.6rem', fontWeight: 700 }} />
          </Box>
          <TextField
            select
            fullWidth
            size="small"
            label="Simulate ERP Role"
            value={userRole}
            onChange={handleRoleChange}
            variant="outlined"
            slotProps={{
              select: { native: true },
              inputLabel: { style: { color: '#94A3B8', fontSize: '0.75rem' } }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                color: '#FFFFFF',
                fontSize: '0.75rem',
                backgroundColor: '#0F172A',
                '& fieldset': { borderColor: '#334155' },
                '&:hover fieldset': { borderColor: '#475569' },
                '&.Mui-focused fieldset': { borderColor: '#38BDF8' },
              }
            }}
          >
            <option value="Admin">Admin (Full Control)</option>
            <option value="Production Manager">Production Manager</option>
            <option value="Inventory Manager">Inventory Manager</option>
            <option value="Purchase Manager">Purchase Manager</option>
            <option value="Sales Manager">Sales Manager</option>
            <option value="HR">HR Specialist</option>
            <option value="Supervisor">Shift Supervisor</option>
            <option value="Operator">Machine Operator</option>
          </TextField>
          <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.55rem', display: 'block', textAlign: 'center' }}>
            Toggle roles to restrict sidebars & screen access.
          </Typography>
        </Stack>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 } }}
      aria-label="mailbox folders"
    >
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {content}
      </Drawer>

      {/* Desktop Persistent Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' },
        }}
        open
      >
        {content}
      </Drawer>
    </Box>
  );
};
export default Sidebar;
