import React from 'react';
import {
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    IconButton,
    Typography,
    SelectChangeEvent,
    Tooltip,
} from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { SUPPORTED_LANGUAGE_LIST, SupportedLanguageCode } from '../../types/translation.types';

export interface LanguageSelectorProps {
    sourceLanguage: SupportedLanguageCode;
    targetLanguage: SupportedLanguageCode;
    onSourceChange: (lang: SupportedLanguageCode) => void;
    onTargetChange: (lang: SupportedLanguageCode) => void;
    onSwap: () => void;
    disabled?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
    sourceLanguage,
    targetLanguage,
    onSourceChange,
    onTargetChange,
    onSwap,
    disabled = false,
}) => {
    const handleSourceChange = (event: SelectChangeEvent<SupportedLanguageCode>) => {
        onSourceChange(event.target.value as SupportedLanguageCode);
    };

    const handleTargetChange = (event: SelectChangeEvent<SupportedLanguageCode>) => {
        onTargetChange(event.target.value as SupportedLanguageCode);
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <FormControl sx={{ minWidth: 200 }} disabled={disabled}>
                <InputLabel id="source-language-label">Translate from</InputLabel>
                <Select
                    labelId="source-language-label"
                    id="source-language-select"
                    value={sourceLanguage}
                    label="Translate from"
                    onChange={handleSourceChange}
                >
                    {SUPPORTED_LANGUAGE_LIST.map((lang) => (
                        <MenuItem key={lang.code} value={lang.code}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <span aria-hidden="true">{lang.flag}</span>
                                <Typography>{lang.name}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    ({lang.nativeName})
                                </Typography>
                            </Box>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            <Tooltip title="Swap languages">
                <span>
                    <IconButton
                        onClick={onSwap}
                        disabled={disabled || sourceLanguage === targetLanguage}
                        color="primary"
                        aria-label="Swap languages"
                        sx={{
                            transition: 'transform 0.3s ease',
                            '&:hover': {
                                transform: 'rotate(180deg)',
                            },
                        }}
                    >
                        <SwapHorizIcon />
                    </IconButton>
                </span>
            </Tooltip>

            <FormControl sx={{ minWidth: 200 }} disabled={disabled}>
                <InputLabel id="target-language-label">Translate to</InputLabel>
                <Select
                    labelId="target-language-label"
                    id="target-language-select"
                    value={targetLanguage}
                    label="Translate to"
                    onChange={handleTargetChange}
                >
                    {SUPPORTED_LANGUAGE_LIST.map((lang) => (
                        <MenuItem key={lang.code} value={lang.code}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <span aria-hidden="true">{lang.flag}</span>
                                <Typography>{lang.name}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    ({lang.nativeName})
                                </Typography>
                            </Box>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        </Box>
    );
};
