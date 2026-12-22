import React, { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel,
    TablePagination,
    Paper,
    Box,
    Typography,
} from '@mui/material';

export interface ColumnDef<T> {
    id: keyof T | string;
    label: string;
    minWidth?: number;
    align?: 'right' | 'left' | 'center';
    sortable?: boolean;
    renderCell?: (row: T) => React.ReactNode;
}

export interface AppDataTableProps<T> {
    columns: ColumnDef<T>[];
    data: T[];
    keyExtractor: (row: T) => string | number;

    // Sorting
    defaultOrderBy?: keyof T | string;
    defaultOrder?: 'asc' | 'desc';
    onSort?: (orderBy: keyof T | string, order: 'asc' | 'desc') => void;

    // Pagination
    enablePagination?: boolean;
    totalCount?: number; // Only needed if Server Side pagination
    page?: number;
    rowsPerPage?: number;
    onPageChange?: (newPage: number) => void;
    onRowsPerPageChange?: (newRowsPerPage: number) => void;
    rowsPerPageOptions?: number[];

    // Styling
    maxHeight?: number | string;
    emptyMessage?: React.ReactNode;
}

export function AppDataTable<T>({
    columns,
    data,
    keyExtractor,

    defaultOrderBy,
    defaultOrder = 'asc',
    onSort,

    enablePagination = false,
    totalCount,
    page = 0,
    rowsPerPage = 10,
    onPageChange,
    onRowsPerPageChange,
    rowsPerPageOptions = [5, 10, 25, 50],

    maxHeight,
    emptyMessage = 'No data available',
}: AppDataTableProps<T>) {
    // Internal Sort State
    const [order, setOrder] = useState<'asc' | 'desc'>(defaultOrder);
    const [orderBy, setOrderBy] = useState<keyof T | string | undefined>(defaultOrderBy);

    // Internal Paging State for Uncontrolled Mode
    const [internalPage, setInternalPage] = useState(0);
    const [internalRowsPerPage, setInternalRowsPerPage] = useState(rowsPerPageOptions[0] || 10);

    // Computed state
    const isControlledPaging = onPageChange !== undefined;
    const activePage = isControlledPaging ? page : internalPage;
    const activeRowsPerPage = isControlledPaging ? rowsPerPage : internalRowsPerPage;

    const handleRequestSort = (property: keyof T | string) => {
        const isAsc = orderBy === property && order === 'asc';
        const newOrder = isAsc ? 'desc' : 'asc';
        setOrder(newOrder);
        setOrderBy(property);
        if (onSort) onSort(property, newOrder);
    };

    const handleChangePage = (_event: unknown, newPage: number) => {
        if (isControlledPaging) {
            onPageChange?.(newPage);
        } else {
            setInternalPage(newPage);
        }
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = parseInt(event.target.value, 10);
        if (isControlledPaging) {
            onRowsPerPageChange?.(newVal);
            onPageChange?.(0);
        } else {
            setInternalRowsPerPage(newVal);
            setInternalPage(0);
        }
    };

    // Default client-side sort & slice if pagination isn't strictly controlled
    const processedData = React.useMemo(() => {
        let result = [...data];

        // Basic Client Sorting string/number
        if (orderBy && !onSort) {
            result.sort((a: any, b: any) => {
                const aVal = a[orderBy as keyof T];
                const bVal = b[orderBy as keyof T];
                if (aVal < bVal) return order === 'asc' ? -1 : 1;
                if (aVal > bVal) return order === 'asc' ? 1 : -1;
                return 0;
            });
        }

        // Basic Client Paging
        if (enablePagination && !onPageChange) {
            result = result.slice(activePage * activeRowsPerPage, activePage * activeRowsPerPage + activeRowsPerPage);
        }

        return result;
    }, [data, orderBy, order, activePage, activeRowsPerPage, enablePagination, onSort, onPageChange]);

    return (
        <Paper sx={{ width: '100%', overflow: 'hidden' }} variant="outlined">
            <TableContainer sx={{ maxHeight }}>
                <Table stickyHeader aria-label="data table">
                    <TableHead>
                        <TableRow>
                            {columns.map((column) => (
                                <TableCell
                                    key={String(column.id)}
                                    align={column.align}
                                    style={{ minWidth: column.minWidth }}
                                    sortDirection={orderBy === column.id ? order : false}
                                    sx={{ fontWeight: 'bold', backgroundColor: 'action.hover' }}
                                >
                                    {column.sortable ? (
                                        <TableSortLabel
                                            active={orderBy === column.id}
                                            direction={orderBy === column.id ? order : 'asc'}
                                            onClick={() => handleRequestSort(column.id)}
                                        >
                                            {column.label}
                                        </TableSortLabel>
                                    ) : (
                                        column.label
                                    )}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {processedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} align="center" sx={{ py: 6 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        {emptyMessage}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            processedData.map((row) => (
                                <TableRow hover role="checkbox" tabIndex={-1} key={keyExtractor(row)}>
                                    {columns.map((column) => {
                                        return (
                                            <TableCell key={String(column.id)} align={column.align}>
                                                {column.renderCell ? column.renderCell(row) : (row as any)[column.id]}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {enablePagination && (
                <TablePagination
                    rowsPerPageOptions={rowsPerPageOptions}
                    component="div"
                    count={totalCount !== undefined ? totalCount : data.length}
                    rowsPerPage={activeRowsPerPage}
                    page={activePage}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            )}
        </Paper>
    );
}
