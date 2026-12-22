import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`app-tabpanel-${index}`}
            aria-labelledby={`app-tab-${index}`}
            {...other}
            style={{ flexGrow: 1, display: value === index ? 'flex' : 'none', flexDirection: 'column' }}
        >
            {value === index && (
                <Box sx={{ p: 3, flexGrow: 1, overflow: 'auto' }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

function a11yProps(index: number) {
    return {
        id: `app-tab-${index}`,
        'aria-controls': `app-tabpanel-${index}`,
    };
}

export interface AppTab {
    label: React.ReactNode;
    content: React.ReactNode;
    disabled?: boolean;
}

export interface AppTabbedPanelProps {
    tabs: AppTab[];
    defaultIndex?: number;
    variant?: 'standard' | 'scrollable' | 'fullWidth';
    orientation?: 'horizontal' | 'vertical';
    onChange?: (index: number) => void;
}

export const AppTabbedPanel: React.FC<AppTabbedPanelProps> = ({
    tabs,
    defaultIndex = 0,
    variant = 'standard',
    orientation = 'horizontal',
    onChange,
}) => {
    const [value, setValue] = useState(defaultIndex);

    const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
        if (onChange) onChange(newValue);
    };

    const isVertical = orientation === 'vertical';

    return (
        <Box
            sx={{
                flexGrow: 1,
                bgcolor: 'background.paper',
                display: isVertical ? 'flex' : 'block',
                height: isVertical ? '100%' : 'auto',
                border: (theme) => `1px solid ${theme.palette.divider}`,
                borderRadius: 1,
                overflow: 'hidden'
            }}
        >
            <Tabs
                orientation={orientation}
                variant={variant}
                value={value}
                onChange={handleChange}
                sx={{
                    borderRight: isVertical ? 1 : 0,
                    borderBottom: isVertical ? 0 : 1,
                    borderColor: 'divider',
                    minWidth: isVertical ? 150 : 'auto',
                }}
            >
                {tabs.map((tab, idx) => (
                    <Tab
                        key={idx}
                        label={tab.label}
                        disabled={tab.disabled}
                        {...a11yProps(idx)}
                    />
                ))}
            </Tabs>
            {tabs.map((tab, idx) => (
                <TabPanel key={idx} value={value} index={idx}>
                    {tab.content}
                </TabPanel>
            ))}
        </Box>
    );
};
