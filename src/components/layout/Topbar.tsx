/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Badge,
  Menu,
  MenuItem,
  Box,
  Avatar,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Button,
  Stack,
  Chip
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LogoutIcon from '@mui/icons-material/Logout';
import CircleIcon from '@mui/icons-material/Circle';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface TopbarProps {
  onDrawerToggle: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onDrawerToggle }) => {
  const { state: authState, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();

  const user = authState.user;

  // Menu Anchors
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);

  const handleNotificationClick = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const handleLogout = async () => {
    setProfileAnchor(null);
    await logout();
  };

  const handleNotificationMark = async (id: string) => {
    await markAsRead(id);
  };

  const handleClearAll = async () => {
    await markAllAsRead();
    setNotificationAnchor(null);
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { lg: `calc(100% - 260px)` },
        ml: { lg: `260px` },
        bgcolor: '#FFFFFF',
        color: '#1E293B',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        borderBottom: '1px solid #E2E8F0',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
      id="topbar-container"
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { lg: 3 } }}>
        {/* Left: Mobile Toggle button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onDrawerToggle}
            sx={{ mr: 2, display: { lg: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary', display: { xs: 'none', md: 'block' } }}>
            Food Enterprise Resource Planner (ERP)
          </Typography>
        </Box>

        {/* Right: Notifications Bell and User Profile Dropdowns */}
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          {/* Notifications Dropdown */}
          <IconButton color="inherit" onClick={handleNotificationClick} id="bell-notifications-button">
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon sx={{ color: '#64748B' }} />
            </Badge>
          </IconButton>
          <Menu
            anchorEl={notificationAnchor}
            open={Boolean(notificationAnchor)}
            onClose={() => setNotificationAnchor(null)}
            slotProps={{
              paper: {
                style: { width: 340, maxHeight: 400, padding: 0 }
              }
            }}
          >
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>System Alerts</Typography>
              {unreadCount > 0 && (
                <Button size="small" onClick={handleClearAll} sx={{ fontSize: '0.75rem', p: 0 }}>
                  Mark all read
                </Button>
              )}
            </Box>
            <Divider />
            <List sx={{ p: 0, maxHeight: 280, overflowY: 'auto' }}>
              {notifications.length > 0 ? (
                notifications.map((alert) => (
                  <ListItem
                    key={alert.id}
                    sx={{
                      bgcolor: alert.read ? 'transparent' : 'rgba(2, 132, 199, 0.04)',
                      borderBottom: '1px solid #F1F5F9',
                      py: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start'
                    }}
                    secondaryAction={
                      !alert.read && (
                        <IconButton size="small" onClick={() => handleNotificationMark(alert.id)}>
                          <CircleIcon sx={{ fontSize: 8, color: '#0284C7' }} />
                        </IconButton>
                      )
                    }
                  >
                    <ListItemText
                      primary={<Typography sx={{ fontSize: '0.825rem', fontWeight: alert.read ? 500 : 600, color: alert.type === 'warning' ? '#B45309' : alert.type === 'error' ? '#B91C1C' : 'text.primary' }}>{alert.title}</Typography>}
                      secondary={<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{alert.message}</Typography>}
                    />
                    <Typography variant="body2" sx={{ fontSize: '0.65rem', color: 'text.secondary', mt: 0.5, px: 2 }}>
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  </ListItem>
                ))
              ) : (
                <ListItem sx={{ py: 3, justifyContent: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>No active notifications.</Typography>
                </ListItem>
              )}
            </List>
          </Menu>

          <Divider orientation="vertical" variant="middle" flexItem sx={{ mx: 0.5 }} />

          {/* User Profile avatar dropdown */}
          <Tooltip title="User Profile Menu">
            <Box
              onClick={handleProfileClick}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
                cursor: 'pointer',
                p: 0.5,
                borderRadius: '20px',
                '&:hover': { bgcolor: '#F8FAFC' }
              }}
            >
              <Avatar
                sx={{
                  bgcolor: '#0F172A',
                  color: '#FFFFFF',
                  width: 32,
                  height: 32,
                  fontSize: '0.875rem',
                  fontWeight: 600
                }}
              >
                {user?.name ? user.name[0] : 'A'}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', leading: '1.2' }}>
                  {user?.name || 'Administrator'}
                </Typography>
                <Chip
                  label={user?.role || 'Admin'}
                  size="small"
                  sx={{
                    height: '16px',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    bgcolor: 'rgba(15, 23, 42, 0.08)',
                    color: '#0F172A',
                    mt: 0.1
                  }}
                />
              </Box>
            </Box>
          </Tooltip>

          <Menu
            anchorEl={profileAnchor}
            open={Boolean(profileAnchor)}
            onClose={() => setProfileAnchor(null)}
            slotProps={{
              paper: {
                style: { width: 220 }
              }
            }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>{user?.name}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{user?.email}</Typography>
            </Box>
            <Divider />
            <MenuItem onClick={() => setProfileAnchor(null)}>My Profile Info</MenuItem>
            <MenuItem onClick={() => setProfileAnchor(null)}>Shift Schedules</MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} />
              Sign Out
            </MenuItem>
          </Menu>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};
export default Topbar;
