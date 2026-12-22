import React from 'react';
import Accordion from '@mui/material/Accordion';
import { AccordionProps } from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

type BaseAccordionProps = Omit<AccordionProps, 'children' | 'title'>;

export type AppCollapsiblePanelProps = BaseAccordionProps & {
    title: React.ReactNode;
    children: React.ReactNode;
    titleVariant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'subtitle1' | 'subtitle2' | 'body1' | 'body2';
};

export const AppCollapsiblePanel: React.FC<AppCollapsiblePanelProps> = ({
    title,
    children,
    titleVariant = 'subtitle1',
    ...rest
}) => {
    return (
        <Accordion
            disableGutters
            elevation={0}
            sx={{
                border: (theme) => `1px solid ${theme.palette.divider}`,
                '&:not(:last-child)': {
                    borderBottom: 0,
                },
                '&:before': {
                    display: 'none',
                },
            }}
            {...rest}
        >
            <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                    backgroundColor: (theme) => theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, .05)'
                        : 'rgba(0, 0, 0, .03)',
                }}
            >
                <Typography variant={titleVariant} fontWeight="medium">{title}</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 2, borderTop: (theme) => `1px solid ${theme.palette.divider}` }}>
                {children}
            </AccordionDetails>
        </Accordion>
    );
};
