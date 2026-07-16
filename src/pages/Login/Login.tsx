/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  FormControlLabel,
  Checkbox,
  Link,
  Stack,
  Alert,
  CircularProgress
} from '@mui/material';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useNotifications();

  // Inputs
  const [email, setEmail] = useState('aniket.sharma@fooderp.com');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);

  // States
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill out all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await login({ email, password });
      showToast('Welcome back! ERP Session active.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      id="login-page-viewport-wrapper"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#0F172A', // Navy Slate background
        p: 2
      }}
    >
      <Card sx={{ maxWidth: 440, width: '100%', borderRadius: 3, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)', border: '1px solid #1E293B' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          {/* Logo Heading */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                bgcolor: 'rgba(56, 189, 248, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2
              }}
            >
              <RestaurantMenuIcon sx={{ color: '#38BDF8', fontSize: '2.25rem' }} />
            </Box>
            <Typography variant="h3" sx={{ fontSize: '1.5rem', fontWeight: 700, color: '#1E293B', textAlign: 'center' }}>
              HARVEST ERP
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, textAlign: 'center' }}>
              Food & Beverage Manufacturing Workspace
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField
                required
                fullWidth
                id="login-email"
                label="Corporate Email Address"
                variant="outlined"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />

              <TextField
                required
                fullWidth
                id="login-password"
                label="System Password"
                variant="outlined"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
              />

              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: -1 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      color="secondary"
                      size="small"
                    />
                  }
                  label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Remember this browser</Typography>}
                />
                <Link
                  href="#"
                  underline="hover"
                  color="secondary"
                  sx={{ fontSize: '0.825rem', fontWeight: 500 }}
                  onClick={() => showToast('Password recovery token has been transmitted to admin.', 'info')}
                >
                  Forgot Key?
                </Link>
              </Stack>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="secondary"
                size="large"
                disabled={loading}
                sx={{ py: 1.25, fontWeight: 600, fontSize: '0.95rem', mt: 1 }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In To Workspace'}
              </Button>
            </Stack>
          </form>

          <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #E2E8F0', textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
              Authorized personal access only. All sessions are logged in compliance with audit logs.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
export default Login;
