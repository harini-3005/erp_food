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
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
  Grid
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

import { employeeService } from '../../services/employeeService';
import { useNotifications } from '../../context/NotificationContext';
import { Employee } from '../../types';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, DataColumn } from '../../components/common/DataTable';
import { Loader } from '../../components/common/Loader';
import { StatusChip } from '../../components/common/StatusChip';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const Employees: React.FC = () => {
  const { showToast } = useNotifications();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Detail panel and dialog states
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form Fields State
  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'Male',
    salary: 0,
    department: 'Administration',
    designation: '',
    shift: 'Day',
    joiningDate: new Date().toISOString().slice(0, 10),
    address: '',
    status: 'Active',
    emergencyContact: {
      name: '',
      relationship: '',
      phone: ''
    }
  });

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const res = await employeeService.getAll();
      setEmployees(res);
      // Sync selected employee state
      if (selectedEmp) {
        const found = res.find(e => e.id === selectedEmp.id);
        setSelectedEmp(found || null);
      }
    } catch (err) {
      showToast('Error retrieving employees roster', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      dob: '',
      gender: 'Male',
      salary: 35000,
      department: 'Production',
      designation: 'Machine Operator',
      shift: 'Day',
      joiningDate: new Date().toISOString().slice(0, 10),
      address: '',
      status: 'Active',
      emergencyContact: {
        name: '',
        relationship: '',
        phone: ''
      }
    });
    setFormOpen(true);
  };

  const handleOpenEdit = (emp: Employee, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(emp.id);
    setFormData({ ...emp });
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await employeeService.delete(deleteId);
      showToast('Employee registry entry deleted.', 'success');
      setDeleteId(null);
      if (selectedEmp?.id === deleteId) {
        setSelectedEmp(null);
      }
      loadEmployees();
    } catch (err) {
      showToast('Could not delete employee record', 'error');
    }
  };

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone) {
      showToast('Please specify employee name, email, and contact number.', 'error');
      return;
    }

    try {
      if (editingId) {
        await employeeService.update(editingId, formData);
        showToast('Employee registry profile updated.', 'success');
      } else {
        await employeeService.create(formData);
        showToast('New personnel profile onboarded successfully.', 'success');
      }
      setFormOpen(false);
      loadEmployees();
    } catch (err) {
      showToast('Failed to commit personnel profile', 'error');
    }
  };

  // DataTable columns definition
  const columns: DataColumn<Employee>[] = [
    {
      id: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.id}</Typography>
    },
    {
      id: 'name',
      label: 'Employee Name',
      sortable: true,
      render: (row) => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem', bgcolor: '#0F172A', color: '#FFFFFF' }}>{row.name[0]}</Avatar>
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>{row.name}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{row.designation}</Typography>
          </Box>
        </Stack>
      )
    },
    { id: 'department', label: 'Department', sortable: true },
    { id: 'shift', label: 'Shift Timing', sortable: true },
    {
      id: 'salary',
      label: 'Salary (INR)',
      sortable: true,
      render: (row) => <Typography variant="body1">₹{row.salary.toLocaleString()}</Typography>
    },
    {
      id: 'joiningDate',
      label: 'Joining Date',
      sortable: true,
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusChip status={row.status} />
    },
    { id: 'actions', label: '' }
  ];

  if (loading) return <Loader message="Accessing secure HR personnel registry..." />;

  return (
    <Box id="employee-module-view">
      {/* Header breadcrumb row */}
      <PageHeader
        title="Employee Registry Control"
        subtitle="Maintain staff lists, shift cycles, pay parameters, and role designations."
        breadcrumbs={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Employees' }]}
        actions={
          <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Onboard Employee
          </Button>
        }
      />

      {/* Main Grid: Data table on left, Profile details pane on right (if selected) */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: selectedEmp ? 8 : 12 }}>
          <DataTable
            columns={columns}
            rows={employees}
            searchField="name"
            searchPlaceholder="Search employees by name..."
            filterOptions={[
              { field: 'department', label: 'Department', options: ['Administration', 'Production', 'Inventory', 'Quality Control', 'Human Resources'] },
              { field: 'status', label: 'Status', options: ['Active', 'Inactive', 'On Leave'] }
            ]}
            actions={(row) => (
              <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                <IconButton size="small" color="primary" onClick={() => setSelectedEmp(row)} title="Inspect Card">
                  <BadgeIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="secondary" onClick={(e) => handleOpenEdit(row, e)} title="Modify Profile">
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteId(row.id); }} title="Remove Onboard">
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            )}
            exportModuleName="Employee_Roster"
            onImportSuccess={loadEmployees}
          />
        </Grid>

        {/* Selected Employee profile details cards panel */}
        {selectedEmp && (
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ position: 'sticky', top: '90px', border: '1px solid #CBD5E1' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h4" sx={{ fontSize: '1.125rem', fontWeight: 600 }}>Employee Profile card</Typography>
                  <Button size="small" color="inherit" onClick={() => setSelectedEmp(null)}>Close</Button>
                </Stack>
                <Divider sx={{ mb: 2.5 }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                  <Avatar sx={{ width: 64, height: 64, mb: 1.5, fontSize: '1.5rem', bgcolor: '#0284C7' }}>{selectedEmp.name[0]}</Avatar>
                  <Typography variant="h4" sx={{ fontSize: '1.125rem', fontWeight: 700 }}>{selectedEmp.name}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>{selectedEmp.designation}</Typography>
                  <Box sx={{ mt: 1 }}>
                    <StatusChip status={selectedEmp.status} />
                  </Box>
                </Box>

                <Stack spacing={2} sx={{ mb: 3 }}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Email Address</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedEmp.email}</Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <PhoneIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Phone Line</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedEmp.phone}</Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <HomeIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Residence Address</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedEmp.address}</Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <CalendarTodayIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Onboarding Date</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedEmp.joiningDate}</Typography>
                    </Box>
                  </Stack>
                </Stack>

                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5, color: 'text.secondary' }}>Emergency Contact Desk</Typography>
                <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#F8FAFC' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                    {selectedEmp.emergencyContact?.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.725rem', mt: 0.25 }}>
                    Relation: {selectedEmp.emergencyContact?.relationship} • Phone: {selectedEmp.emergencyContact?.phone}
                  </Typography>
                </Card>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Onboarding Dialog Component */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{editingId ? 'Modify Personnel Details' : 'Register New Employee'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Full Employee Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Corporate Email"
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Contact Phone"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Date of Birth"
                type="date"
                value={formData.dob}
                onChange={e => setFormData({ ...formData, dob: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Gender"
                value={formData.gender}
                onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Salary (INR / Month)"
                type="number"
                value={formData.salary}
                onChange={e => setFormData({ ...formData, salary: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Department Assigned"
                value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Administration">Administration</option>
                <option value="Production">Production</option>
                <option value="Inventory">Inventory</option>
                <option value="Quality Control">Quality Control</option>
                <option value="Sales">Sales</option>
                <option value="Purchase">Purchase</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Maintenance">Maintenance</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Designation/Role Name"
                value={formData.designation}
                onChange={e => setFormData({ ...formData, designation: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Work Shift Timing"
                value={formData.shift}
                onChange={e => setFormData({ ...formData, shift: e.target.value as any })}
                slotProps={{ select: { native: true } }}
              >
                <option value="Day">Day Shift</option>
                <option value="Night">Night Shift</option>
                <option value="Evening">Evening Shift</option>
                <option value="Rotational">Rotational</option>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Joining Date"
                type="date"
                value={formData.joiningDate}
                onChange={e => setFormData({ ...formData, joiningDate: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Current Residence Address"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', mb: 1 }}>Emergency Contact Card</Typography>
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Contact Name"
                    value={formData.emergencyContact?.name}
                    onChange={e => setFormData({
                      ...formData,
                      emergencyContact: { ...formData.emergencyContact!, name: e.target.value }
                    })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Relationship"
                    value={formData.emergencyContact?.relationship}
                    onChange={e => setFormData({
                      ...formData,
                      emergencyContact: { ...formData.emergencyContact!, relationship: e.target.value }
                    })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Contact Phone"
                    value={formData.emergencyContact?.phone}
                    onChange={e => setFormData({
                      ...formData,
                      emergencyContact: { ...formData.emergencyContact!, phone: e.target.value }
                    })}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleFormSubmit} variant="contained" color="secondary">
            {editingId ? 'Apply Changes' : 'Confirm Onboard'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Revoke Personnel Assignment"
        message="Are you sure you want to delete this employee record? This action is irreversible."
        confirmText="Confirm Delete"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};
export default Employees;
