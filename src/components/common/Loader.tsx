/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface LoaderProps {
  message?: string;
  height?: string | number;
}

export const Loader: React.FC<LoaderProps> = ({ message = 'Loading ERP Data...', height = '40vh' }) => {
  return (
    <Box
      id="circular-loader-wrapper"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height,
        width: '100%',
      }}
    >
      <CircularProgress size={40} thickness={4} color="secondary" sx={{ mb: 2 }} />
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
        {message}
      </Typography>
    </Box>
  );
};
export default Loader;
