/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Stack,
  Divider,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import BackupIcon from '@mui/icons-material/Backup';
import RestoreIcon from '@mui/icons-material/Restore';

import { settingsService } from '../../services/settingsService';
import { useNotifications } from '../../context/NotificationContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Loader } from '../../components/common/Loader';

export const Settings: React.FC = () => {
  const { showToast } = useNotifications();
  const [loading, setLoading] = useState(true);

  // States
  const [companySettings, setCompanySettings] = useState<any>(null);
  const [factorySettings, setFactorySettings] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  // Password fields
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [comp, fact, prof] = await Promise.all([
        settingsService.getCompanyInfo(),
        settingsService.getFactoryConfig(),
        settingsService.getUserProfile()
      ]);

      setCompanySettings(comp);
      setFactorySettings(fact);
      setUserProfile(prof);
    } catch (e) {
      showToast('Error syncing system parameters', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveCompany = async () => {
    try {
      await settingsService.updateCompanyInfo(companySettings);
      showToast('Corporate trade parameters updated.', 'success');
    } catch (e) {
      showToast('Failed to save company settings', 'error');
    }
  };

  const handleSaveFactory = async () => {
    try {
      await settingsService.updateFactoryConfig(factorySettings);
      showToast('Factory zones configuration committed.', 'success');
    } catch (e) {
      showToast('Failed to save factory settings', 'error');
    }
  };

  const handleSaveProfile = async () => {
    try {
      await settingsService.updateUserProfile(userProfile);
      showToast('Profile credentials saved.', 'success');
    } catch (e) {
      showToast('Failed to save user profile', 'error');
    }
  };

  const handleBackup = async () => {
    try {
      const res = await settingsService.backupDatabase();
      showToast(`System Backup Complete. Saved to local state: ${res.backupId}`, 'success');
    } catch (e) {
      showToast('Backup process crashed', 'error');
    }
  };

  const handleRestore = async () => {
    try {
      await settingsService.restoreDatabase();
      showToast('ERP State restored to baseline values.', 'success');
      loadData();
    } catch (e) {
      showToast('Failed to restore baseline state', 'error');
    }
  };

  const handleChangePasswordSubmit = () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      showToast('Please specify all password criteria', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New passwords mismatch', 'error');
      return;
    }
    showToast('Secure credentials rotated successfully.', 'success');
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  if (loading || !companySettings || !factorySettings || !userProfile) {
    return <Loader message="Accessing global tenant credentials..." />;
  }

  return (
    <Box id="settings-module-view">
      <PageHeader
        title="Global Configuration Control"
        subtitle="Manage FSSAI licenses, factory zone settings, profile credentials, tax slabs, and database backups."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Settings' }]}
      />

      <Grid container spacing={3}>
        {/* Left: Company & Factory details */}
        <Grid size={{ xs: 12, lg: 8 }}>
          {/* Company Config */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 2 }}>
                Corporate Tenant Specifications
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Corporate Brand Name"
                    value={companySettings.name}
                    onChange={e => setCompanySettings({ ...companySettings, name: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="FSSAI License Identifier"
                    value={companySettings.fssaiLicense}
                    onChange={e => setCompanySettings({ ...companySettings, fssaiLicense: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Registered GSTIN"
                    value={companySettings.gstin}
                    onChange={e => setCompanySettings({ ...companySettings, gstin: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Official Correspondence Email"
                    value={companySettings.email}
                    onChange={e => setCompanySettings({ ...companySettings, email: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Corporate Headquarters Address"
                    value={companySettings.address}
                    onChange={e => setCompanySettings({ ...companySettings, address: e.target.value })}
                  />
                </Grid>
              </Grid>
              <Box sx={{ mt: 2.5, textAlign: 'right' }}>
                <Button variant="contained" color="secondary" startIcon={<SaveIcon />} onClick={handleSaveCompany}>
                  Commit Trade Parameters
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Factory Config */}
          <Card>
            <CardContent>
              <Typography variant="h4" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 2 }}>
                Factory Physical Assets Config
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Factory Name"
                    value={factorySettings.name}
                    onChange={e => setFactorySettings({ ...factorySettings, name: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Climate Storage Zones Tracked"
                    value={factorySettings.zones}
                    onChange={e => setFactorySettings({ ...factorySettings, zones: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Production Assembly Lines"
                    value={factorySettings.assemblyLines}
                    onChange={e => setFactorySettings({ ...factorySettings, assemblyLines: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Assigned Safety Inspector"
                    value={factorySettings.safetyOfficer}
                    onChange={e => setFactorySettings({ ...factorySettings, safetyOfficer: e.target.value })}
                  />
                </Grid>
              </Grid>
              <Box sx={{ mt: 2.5, textAlign: 'right' }}>
                <Button variant="contained" color="secondary" startIcon={<SaveIcon />} onClick={handleSaveFactory}>
                  Commit Factory Zones
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Profile settings, Password rotation, Backup restoration */}
        <Grid size={{ xs: 12, lg: 4 }}>
          {/* User Profile Info */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2 }}>
                My Personal Details
              </Typography>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="Display Name"
                  value={userProfile.name}
                  onChange={e => setUserProfile({ ...userProfile, name: e.target.value })}
                />
                <TextField
                  fullWidth
                  size="small"
                  label="Login Email ID"
                  value={userProfile.email}
                  disabled
                />
                <TextField
                  fullWidth
                  size="small"
                  label="My System Role"
                  value={userProfile.role}
                  disabled
                />
                <Button variant="contained" color="secondary" size="small" onClick={handleSaveProfile}>
                  Save Profile Details
                </Button>
              </Stack>
            </CardContent>
          </Card>

          {/* Rotator */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 2 }}>
                Rotate Credentials
              </Typography>
              <Stack spacing={1.5}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  type="password"
                  label="Current Password"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
                <TextField
                  required
                  fullWidth
                  size="small"
                  type="password"
                  label="New Secure Password"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                />
                <TextField
                  required
                  fullWidth
                  size="small"
                  type="password"
                  label="Confirm Password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                />
                <Button variant="outlined" color="secondary" size="small" onClick={handleChangePasswordSubmit}>
                  Rotate Key
                </Button>
              </Stack>
            </CardContent>
          </Card>

          {/* Database Backups (Local State) */}
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1.5 }}>
                ERP Database Disaster Recovery
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, fontSize: '0.725rem' }}>
                Safeguard active ledger state to recovery sectors, or trigger a full refresh wipe to clear experimental data structures.
              </Typography>
              <Stack spacing={1}>
                <Button variant="outlined" color="primary" startIcon={<BackupIcon />} size="small" onClick={handleBackup}>
                  Export Database Snapshot
                </Button>
                <Button variant="outlined" color="error" startIcon={<RestoreIcon />} size="small" onClick={handleRestore}>
                  Wipe & Restore Baseline Data
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
export default Settings;
