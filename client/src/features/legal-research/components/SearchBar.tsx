import CloseIcon from '@mui/icons-material/Close';
import HistoryIcon from '@mui/icons-material/History';
import SearchIcon from '@mui/icons-material/Search';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React, { useState, useEffect } from 'react';

import { ContextualHelp } from '../../../shared/components/accessibility';
// Remove mock suggestions import - will use real API suggestions when available

interface SearchBarProps {
    query: string;
    onQueryChange: (query: string) => void;
    advancedEnabled: boolean;
    onAdvancedToggle: (enabled: boolean) => void;
    onSearch: () => void;
}

interface SearchOption {
    label: string;
    type: 'recent' | 'suggestion';
}

export const SearchBar: React.FC<SearchBarProps> = ({
    query,
    onQueryChange,
    advancedEnabled,
    onAdvancedToggle,
    onSearch
}) => {
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [open, setOpen] = useState(false);

    // Derive options based on whether we have input
    const options: SearchOption[] = query.trim() === ''
        ? recentSearches.map(r => ({ label: r, type: 'recent' as const }))
        : []; // Remove mock suggestions - will implement real suggestions later

    const handleSearchSubmit = (searchQuery: string) => {
        const trimmed = searchQuery.trim();
        if (trimmed) {
            setRecentSearches(prev => {
                const filtered = prev.filter(q => q.toLowerCase() !== trimmed.toLowerCase());
                return [trimmed, ...filtered].slice(0, 5);
            });
        }
        onSearch();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearchSubmit(query);
            setOpen(false);
        }
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 1 }}>
                <Autocomplete
                    fullWidth
                    freeSolo
                    open={open}
                    onOpen={() => { setOpen(true); }}
                    onClose={() => { setOpen(false); }}
                    inputValue={query}
                    onInputChange={(_, newInputValue) => {
                        onQueryChange(newInputValue);
                    }}
                    options={options}
                    getOptionLabel={(option) => typeof option === 'string' ? option : option.label}
                    renderOption={(props, option) => {
                        const { key, ...otherProps } = props;
                        return (
                            <li key={key} {...otherProps}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {option.type === 'recent' ? (
                                        <HistoryIcon fontSize="small" color="action" />
                                    ) : (
                                        <SearchIcon fontSize="small" color="action" />
                                    )}
                                    <Typography variant="body2">{option.label}</Typography>
                                </Box>
                            </li>
                        );
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Search legal database"
                            variant="outlined"
                            onKeyDown={handleKeyDown}
                            InputProps={{
                                ...params.InputProps,
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <React.Fragment>
                                        {query && (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    size="small"
                                                    aria-label="Clear search query"
                                                    onClick={() => {
                                                        onQueryChange('');
                                                        setOpen(false);
                                                    }}
                                                >
                                                    <CloseIcon fontSize="small" />
                                                </IconButton>
                                            </InputAdornment>
                                        )}
                                        {params.InputProps.endAdornment}
                                    </React.Fragment>
                                ),
                            }}
                        />
                    )}
                />
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={advancedEnabled}
                                onChange={(e) => { onAdvancedToggle(e.target.checked); }}
                                color="primary"
                            />
                        }
                        label="Advanced Search"
                        sx={{ whiteSpace: 'nowrap', mr: 0 }}
                    />
                    <ContextualHelp
                        title="Advanced Search"
                        description="Enable advanced search to use exact match phrases (with quotes), boolean operators (AND, OR, NOT), and proximity searches."
                    />
                </Box>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1, display: 'block' }}>
                Try searching for a case name (e.g. "Kesavananda Bharati"), sections (e.g. "IPC 302", "BNS 103"), or topics.
            </Typography>
        </Box>
    );
};
