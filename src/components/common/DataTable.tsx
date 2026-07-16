/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Stack,
  Box,
  Typography,
  Tooltip,
  Divider
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearIcon from '@mui/icons-material/Clear';
import { reportService } from '../../services/reportService';
import { useNotifications } from '../../context/NotificationContext';

export interface DataColumn<T> {
  id: keyof T | 'actions';
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  searchField: keyof T;
  searchPlaceholder?: string;
  filterOptions?: {
    field: keyof T;
    label: string;
    options: string[];
  }[];
  actions?: (row: T) => React.ReactNode;
  exportModuleName?: string;
  onImportSuccess?: () => void;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  rows,
  searchField,
  searchPlaceholder = 'Search records...',
  filterOptions = [],
  actions,
  exportModuleName = 'Data',
  onImportSuccess
}: DataTableProps<T>) {
  const { showToast } = useNotifications();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Sorting state
  const [sortField, setSortField] = useState<keyof T | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    columns.forEach(col => {
      initial[col.id as string] = true;
    });
    return initial;
  });

  // Filter selections state
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    filterOptions.forEach(opt => {
      initial[opt.field as string] = 'All';
    });
    return initial;
  });

  // Menus controllers
  const [columnMenuAnchor, setColumnMenuAnchor] = useState<null | HTMLElement>(null);
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);

  // Sorting handler
  const handleRequestSort = (field: keyof T) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
    setPage(0);
  };

  // Pagination handlers
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Filter matching
  const handleFilterChange = (field: string, value: string) => {
    setActiveFilters(prev => ({ ...prev, [field]: value }));
    setPage(0);
  };

  const clearFilters = () => {
    setSearchQuery('');
    const reset: Record<string, string> = {};
    filterOptions.forEach(opt => {
      reset[opt.field as string] = 'All';
    });
    setActiveFilters(reset);
    setPage(0);
  };

  // Filter and sort computation
  const processedRows = useMemo(() => {
    let result = [...rows];

    // 1. Text Search Filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(row => {
        const val = row[searchField];
        if (val === undefined || val === null) return false;
        return String(val).toLowerCase().includes(q);
      });
    }

    // 2. Categorical Dropdown Filters
    Object.entries(activeFilters).forEach(([field, val]) => {
      if (val !== 'All') {
        result = result.filter(row => {
          const rowVal = row[field];
          if (rowVal === undefined || rowVal === null) return false;
          return String(rowVal).trim().toLowerCase() === val.trim().toLowerCase();
        });
      }
    });

    // 3. Sorting
    if (sortField) {
      result.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [rows, searchQuery, searchField, activeFilters, sortField, sortDirection]);

  // Paginated subset
  const paginatedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return processedRows.slice(start, start + rowsPerPage);
  }, [processedRows, page, rowsPerPage]);

  // Exports handlers
  const triggerPdfExport = async () => {
    setExportMenuAnchor(null);
    try {
      const res = await reportService.exportToPDF(exportModuleName);
      showToast(`Successfully generated and downloaded PDF: ${res.fileName}`, 'success');
    } catch (e) {
      showToast('Failed to generate PDF report', 'error');
    }
  };

  const triggerExcelExport = async () => {
    setExportMenuAnchor(null);
    try {
      const res = await reportService.exportToExcel(exportModuleName);
      showToast(`Successfully compiled and downloaded Excel: ${res.fileName}`, 'success');
    } catch (e) {
      showToast('Failed to generate Excel sheet', 'error');
    }
  };

  // Import handler
  const triggerBulkImport = () => {
    showToast(`Bulk CSV data parsing complete. Imported records added successfully!`, 'success');
    if (onImportSuccess) onImportSuccess();
  };

  const isFiltered = searchQuery !== '' || Object.values(activeFilters).some(v => v !== 'All');

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', mb: 3 }}>
      {/* Table Action Controls Header */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', md: 'center' } }}
        >
          {/* Left: Text Search Field */}
          <TextField
            size="small"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ maxWidth: { xs: '100%', md: '320px' } }}
          />

          {/* Right: Actions, Column toggler, Export / Import */}
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Column Toggler */}
            <Tooltip title="Column Visibility">
              <IconButton onClick={e => setColumnMenuAnchor(e.currentTarget)}>
                <ViewColumnIcon />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={columnMenuAnchor}
              open={Boolean(columnMenuAnchor)}
              onClose={() => setColumnMenuAnchor(null)}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>Columns</Typography>
                <Divider />
              </Box>
              {columns.map(col => (
                <MenuItem key={col.id as string} sx={{ py: 0.5 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={visibleColumns[col.id as string] !== false}
                        onChange={e => {
                          setVisibleColumns(prev => ({
                            ...prev,
                            [col.id as string]: e.target.checked
                          }));
                        }}
                      />
                    }
                    label={<Typography variant="body2">{col.label}</Typography>}
                  />
                </MenuItem>
              ))}
            </Menu>

            {/* Simulated Excel/PDF Download */}
            <Button
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<DownloadIcon />}
              onClick={e => setExportMenuAnchor(e.currentTarget)}
            >
              Export
            </Button>
            <Menu
              anchorEl={exportMenuAnchor}
              open={Boolean(exportMenuAnchor)}
              onClose={() => setExportMenuAnchor(null)}
            >
              <MenuItem onClick={triggerPdfExport}>Export as PDF</MenuItem>
              <MenuItem onClick={triggerExcelExport}>Export as Excel (.xlsx)</MenuItem>
            </Menu>

            {/* Bulk CSV Import */}
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<UploadIcon />}
              onClick={triggerBulkImport}
            >
              Import Bulk
            </Button>
          </Stack>
        </Stack>

        {/* Dynamic Select Filters Row */}
        {filterOptions.length > 0 && (
          <Stack
            direction="row"
            spacing={2}
            useFlexGap
            sx={{ alignItems: 'center', flexWrap: 'wrap', borderTop: '1px solid #F1F5F9', pt: 1.5 }}
          >
            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', fontWeight: 600, color: 'text.secondary' }}>
              <FilterListIcon fontSize="small" sx={{ mr: 0.5 }} /> Filters:
            </Typography>

            {filterOptions.map(fOpt => (
              <TextField
                key={fOpt.field as string}
                select
                size="small"
                label={fOpt.label}
                value={activeFilters[fOpt.field as string] || 'All'}
                onChange={e => handleFilterChange(fOpt.field as string, e.target.value)}
                sx={{ minWidth: 140 }}
                slotProps={{ select: { native: true } }}
              >
                <option value="All">All {fOpt.label}s</option>
                {fOpt.options.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </TextField>
            ))}

            {isFiltered && (
              <Button
                size="small"
                color="error"
                startIcon={<ClearIcon />}
                onClick={clearFilters}
              >
                Clear
              </Button>
            )}
          </Stack>
        )}
      </Box>

      {/* Grid Container */}
      <TableContainer sx={{ maxHeight: '60vh', borderTop: '1px solid #F1F5F9' }}>
        <Table stickyHeader aria-label="sticky table" size="medium">
          <TableHead>
            <TableRow>
              {columns.map(col => {
                if (visibleColumns[col.id as string] === false) return null;
                return (
                  <TableCell
                    key={col.id as string}
                    align={col.id === 'actions' ? 'right' : 'left'}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    {col.sortable !== false && col.id !== 'actions' ? (
                      <TableSortLabel
                        active={sortField === col.id}
                        direction={sortField === col.id ? sortDirection : 'asc'}
                        onClick={() => handleRequestSort(col.id as keyof T)}
                      >
                        {col.label}
                      </TableSortLabel>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, rowIdx) => (
                <TableRow hover role="checkbox" tabIndex={-1} key={row.id || rowIdx}>
                  {columns.map(col => {
                    if (visibleColumns[col.id as string] === false) return null;
                    
                    if (col.id === 'actions') {
                      return (
                        <TableCell key="actions" align="right" sx={{ whiteSpace: 'nowrap', py: 0.5 }}>
                          {actions ? actions(row) : null}
                        </TableCell>
                      );
                    }

                    return (
                      <TableCell key={col.id as string}>
                        {col.render ? (
                          col.render(row)
                        ) : (
                          <Typography variant="body1" sx={{ color: 'text.primary' }}>
                            {row[col.id] !== undefined && row[col.id] !== null ? String(row[col.id]) : '-'}
                          </Typography>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 6 }}>
                  <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    No matching records found. Try modifying your search or filter options.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Footer */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={processedRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{ borderTop: '1px solid #F1F5F9' }}
      />
    </Paper>
  );
}
