/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Chip } from '@mui/material';

interface StatusChipProps {
  status: string;
}

export const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const normalized = status.trim().toLowerCase();

  let color: 'success' | 'error' | 'warning' | 'info' | 'default' = 'default';
  
  if (
    normalized === 'active' ||
    normalized === 'completed' ||
    normalized === 'qc approved' ||
    normalized === 'approved' ||
    normalized === 'paid' ||
    normalized === 'in stock' ||
    normalized === 'delivered'
  ) {
    color = 'success';
  } else if (
    normalized === 'inactive' ||
    normalized === 'cancelled' ||
    normalized === 'qc failed' ||
    normalized === 'rejected' ||
    normalized === 'unpaid' ||
    normalized === 'out of stock' ||
    normalized === 'expired' ||
    normalized === 'damaged'
  ) {
    color = 'error';
  } else if (
    normalized === 'on leave' ||
    normalized === 'low stock' ||
    normalized === 'scheduled' ||
    normalized === 'pending' ||
    normalized === 'partially paid' ||
    normalized === 'in transit' ||
    normalized === 'processing' ||
    normalized === 'confirmed' ||
    normalized === 'draft' ||
    normalized === 'pending decision' ||
    normalized === 'under incubation'
  ) {
    color = 'warning';
  } else if (
    normalized === 'in progress' ||
    normalized === 'shipped' ||
    normalized === 'rotational' ||
    normalized === 'evening' ||
    normalized === 'night'
  ) {
    color = 'info';
  }

  return (
    <Chip
      label={status}
      size="small"
      color={color}
      sx={{
        fontWeight: 600,
        fontSize: '0.7rem',
        borderRadius: '4px',
        textTransform: 'uppercase',
        height: '20px'
      }}
    />
  );
};
export default StatusChip;
