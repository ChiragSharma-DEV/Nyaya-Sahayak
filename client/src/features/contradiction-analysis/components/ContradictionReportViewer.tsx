import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Accordion from '@mui/material/Accordion';
/* eslint-disable @typescript-eslint/no-deprecated */
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { ContradictionReport, Contradiction, Evidence } from '../types/analysis.types';

interface ContradictionReportViewerProps {
  report: ContradictionReport;
}

const severityColors = {
  critical: 'error' as const,
  moderate: 'warning' as const,
  minor: 'success' as const,
};

const bgColors = {
  critical: 'error.50',
  moderate: 'warning.50',
  minor: 'success.50',
};

const severityIcons = {
  critical: <ErrorOutlineIcon color="error" />,
  moderate: <WarningAmberIcon color="warning" />,
  minor: <InfoOutlinedIcon color="success" />,
};

// Sub-component for individual evidence block to handle expand/collapse state independently
const EvidenceBlock: React.FC<{ ev: Evidence, severity: string, index: number }> = ({ ev, severity, index }) => {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const bgColorMap = bgColors as Record<string, string>;
  const activeBgColor = bgColorMap[severity] ?? 'grey.50';
  const headerColor = severity === 'critical' ? 'error' : severity === 'moderate' ? 'warning' : 'success';

  // Mock full context generation based on the snippet
  const fullContextMock = `(Expanded Context) ... preceding information from the document which provides additional framing. ${ev.text} Subsequent statements that follow the quoted text to give a complete picture of the discussion ...`;

  const handleGoToSource = () => {
    navigate(`/documents/${ev.documentId}`, { state: { pageNumber: ev.pageNumber } });
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: activeBgColor,
        borderColor: `${headerColor}.main`,
        borderWidth: 1,
        borderStyle: 'solid'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Stack spacing={1}>
          <Tooltip title={`Source document ID: ${ev.documentId}`} placement="top-start">
            <Chip
              icon={<ReceiptLongIcon />}
              label={`Doc ${String(index + 1)}`}
              size="small"
              color={headerColor}
              variant="filled"
              sx={{ width: 'fit-content' }}
            />
          </Tooltip>

          <Button
            size="small"
            variant="text"
            color={headerColor}
            endIcon={<OpenInNewIcon fontSize="small" />}
            onClick={handleGoToSource}
            sx={{ px: 0, minWidth: 'auto', justifyContent: 'flex-start' }}
          >
            Go to Source
          </Button>
        </Stack>

        <Tooltip title={`Located on page ${String(ev.pageNumber)}, lines ${ev.lineNumbers.join(', ')}`} placement="top-end">
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', bgcolor: 'background.paper', px: 1, py: 0.5, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
            Pg {ev.pageNumber} • Ln {ev.lineNumbers.join(', ')}
          </Typography>
        </Tooltip>
      </Box>

      <Typography variant="body1" sx={{ flexGrow: 1, fontWeight: 500, fontStyle: 'italic', mb: 2 }}>
        "{ev.text}"
      </Typography>

      <Divider sx={{ my: 1 }} />

      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2, p: 1.5, bgcolor: 'background.paper', borderRadius: 1 }}>
          {fullContextMock}
        </Typography>
      </Collapse>

      <Button
        size="small"
        color={headerColor}
        onClick={() => { setExpanded(!expanded); }}
        endIcon={expanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
        sx={{ alignSelf: 'flex-start', mt: 'auto' }}
      >
        {expanded ? 'Hide Context' : 'Show Full Context'}
      </Button>
    </Paper>
  );
};

export const ContradictionReportViewer: React.FC<ContradictionReportViewerProps> = ({ report }) => {
  const { contradictions } = report;
  const [activeId, setActiveId] = useState<string | null>(null);

  const contradictionMap = useMemo(() => {
    const map = new Map<string, Contradiction>();
    contradictions.forEach(c => map.set(c.contradictionId, c));
    return map;
  }, [contradictions]);

  const groupedContradictions = useMemo(() => {
    const groups = {
      critical: [] as Contradiction[],
      moderate: [] as Contradiction[],
      minor: [] as Contradiction[],
    };

    contradictions.forEach((c) => {
      groups[c.severity].push(c);
    });

    return groups;
  }, [contradictions]);

  const allOrderedIds = useMemo(() => {
    return [
      ...groupedContradictions.critical.map(c => c.contradictionId),
      ...groupedContradictions.moderate.map(c => c.contradictionId),
      ...groupedContradictions.minor.map(c => c.contradictionId),
    ];
  }, [groupedContradictions]);

  const scrollToId = (id: string) => {
    const element = document.getElementById(`contradiction-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveId(id);
    }
  };

  const handleNextPrev = (currentId: string, direction: 'next' | 'prev') => {
    const currentIndex = allOrderedIds.indexOf(currentId);
    if (direction === 'next' && currentIndex < allOrderedIds.length - 1) {
      const nextId = allOrderedIds[currentIndex + 1];
      if (nextId) scrollToId(nextId);
    } else if (direction === 'prev' && currentIndex > 0) {
      const prevId = allOrderedIds[currentIndex - 1];
      if (prevId) scrollToId(prevId);
    }
  };

  const totalCount = contradictions.length;

  if (contradictions.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No contradictions found in this report.
        </Typography>
      </Paper>
    );
  }

  const renderContradictionList = (list: Contradiction[], title: string, color: 'error' | 'warning' | 'success') => {
    if (list.length === 0) return null;

    return (
      <Box sx={{ mb: 6 }}>
        <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip label={list.length} color={color} size="small" /> {title}
        </Typography>
        <Stack spacing={3}>
          {list.map((c) => (
            <Accordion
              key={c.contradictionId}
              id={`contradiction-${c.contradictionId}`}
              variant="outlined"
              defaultExpanded
              elevation={activeId === c.contradictionId ? 4 : 0}
              sx={{
                border: activeId === c.contradictionId ? 2 : 1,
                borderColor: activeId === c.contradictionId ? `${severityColors[c.severity]}.light` : 'divider',
                transition: 'all 0.3s ease'
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  {severityIcons[c.severity]}
                  <Typography sx={{ fontWeight: 600, flex: 1 }}>
                    {c.description}
                  </Typography>
                  <Chip
                    label={`Confidence: ${String(c.confidence)}%`}
                    size="small"
                    variant="outlined"
                    color={color}
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                  {c.evidence.map((ev, idx) => (
                    <Grid item xs={12} md={c.evidence.length === 2 ? 6 : 12} key={idx}>
                      <EvidenceBlock ev={ev} severity={c.severity} index={idx} />
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                  <Button
                    size="small"
                    startIcon={<ArrowUpwardIcon />}
                    disabled={allOrderedIds.indexOf(c.contradictionId) === 0}
                    onClick={() => { handleNextPrev(c.contradictionId, 'prev'); }}
                  >
                    Previous
                  </Button>
                  <Button
                    size="small"
                    endIcon={<ArrowDownwardIcon />}
                    disabled={allOrderedIds.indexOf(c.contradictionId) === allOrderedIds.length - 1}
                    onClick={() => { handleNextPrev(c.contradictionId, 'next'); }}
                  >
                    Next
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Box>
    );
  };

  return (
    <Grid container spacing={4}>
      {/* 
        Mini-map Sidebar (Left Column on large screens)
      */}
      <Grid item xs={12} md={4} lg={3}>
        <Box sx={{ position: 'sticky', top: 24 }}>
          {/* Summary Section */}
          <Paper sx={{ p: 3, mb: 3 }} variant="outlined">
            <Typography variant="h6" gutterBottom>
              Summary
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              <Chip label={`Total: ${String(totalCount)}`} size="small" />
              <Chip
                label={String(groupedContradictions.critical.length)}
                color="error"
                size="small"
                variant={groupedContradictions.critical.length > 0 ? "filled" : "outlined"}
              />
              <Chip
                label={String(groupedContradictions.moderate.length)}
                color="warning"
                size="small"
                variant={groupedContradictions.moderate.length > 0 ? "filled" : "outlined"}
              />
              <Chip
                label={String(groupedContradictions.minor.length)}
                color="success"
                size="small"
                variant={groupedContradictions.minor.length > 0 ? "filled" : "outlined"}
              />
            </Stack>
          </Paper>

          {/* Mini-map */}
          <Paper variant="outlined" sx={{ maxHeight: 'calc(100vh - 200px)', overflow: 'auto' }}>
            <List dense subheader={
              <Typography variant="subtitle2" sx={{ px: 2, py: 1, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
                Navigation Map
              </Typography>
            }>
              {allOrderedIds.map((id, index) => {
                const c = contradictionMap.get(id);
                if (!c) return null;
                return (
                  <ListItem key={id} disablePadding>
                    <ListItemButton
                      onClick={() => { scrollToId(id); }}
                      selected={activeId === id}
                      sx={{ pl: 2 }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {severityIcons[c.severity]}
                      </ListItemIcon>
                      <ListItemText
                        primary={`Contradiction ${String(index + 1)}`}
                        secondary={c.severity.charAt(0).toUpperCase() + c.severity.slice(1)}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: activeId === id ? 600 : 400 }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Box>
      </Grid>

      {/* 
        Main Content Area (Right Column on large screens)
      */}
      <Grid item xs={12} md={8} lg={9}>
        {/* Grouped Contradictions */}
        {renderContradictionList(groupedContradictions.critical, "Critical Contradictions", "error")}
        {renderContradictionList(groupedContradictions.moderate, "Moderate Contradictions", "warning")}
        {renderContradictionList(groupedContradictions.minor, "Minor Contradictions", "success")}
      </Grid>
    </Grid>
  );
};
