/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Stack
} from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs: { label: string; href?: string }[];
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  actions
}) => {
  return (
    <Box sx={{ mb: 3 }} id="page-header-container">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
      >
        <Box>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
            aria-label="breadcrumb"
            sx={{ mb: 0.5 }}
          >
            {breadcrumbs.map((bc, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return isLast ? (
                <Typography key={idx} variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {bc.label}
                </Typography>
              ) : (
                <Link
                  key={idx}
                  underline="hover"
                  color="inherit"
                  href={bc.href || '#'}
                  sx={{ fontSize: '0.75rem', fontWeight: 400, color: 'text.secondary' }}
                >
                  {bc.label}
                </Link>
              );
            })}
          </Breadcrumbs>
          
          <Typography variant="h2" sx={{ fontSize: '1.5rem', fontWeight: 600, color: 'text.primary' }}>
            {title}
          </Typography>
          
          {subtitle && (
            <Typography variant="body1" sx={{ color: 'text.secondary', mt: 0.5, fontSize: '0.875rem' }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        
        {actions && (
          <Box sx={{ alignSelf: { xs: 'stretch', sm: 'auto' } }}>
            <Stack direction="row" spacing={1} sx={{ justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
              {actions}
            </Stack>
          </Box>
        )}
      </Stack>
    </Box>
  );
};
export default PageHeader;
