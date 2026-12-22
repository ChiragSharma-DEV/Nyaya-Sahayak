import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useState, useMemo, useEffect } from 'react';

import { AdvancedFilters } from '../components/AdvancedFilters';
import { ExportResultsPanel } from '../components/ExportResultsPanel';
import { ResultsList } from '../components/ResultsList';
import { SearchBar } from '../components/SearchBar';

import type { AdvancedSearchFilters, LegalCase } from '../types';
import { researchService } from '../services/researchService';
import type { SearchQuery } from '../services/researchService';

const initialFilters: AdvancedSearchFilters = {
  court: 'All Courts',
  dateRange: { from: null, to: null },
  sections: [],
  caseTypes: [],
  relevanceThreshold: 50,
};

const LegalResearchPage = (): JSX.Element => {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [advancedEnabled, setAdvancedEnabled] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [filters, setFilters] = useState<AdvancedSearchFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const [selectedResults, setSelectedResults] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [results, setResults] = useState<LegalCase[]>([]);
  const ITEMS_PER_PAGE = 5;

  // Reset to first page whenever search criteria or filters change
  useEffect(() => {
    setPage(1);
    setSelectedResults([]); // Clear selections on new search criteria
  }, [activeQuery, filters, advancedEnabled]);

  const filteredResults = useMemo(() => {
    if (!hasSearched) return [];
    return results;
  }, [hasSearched, results]);

  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
  const paginatedResults = filteredResults.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const handleSearch = () => {
    if (query.trim() || advancedEnabled) {
      setHasSearched(true);
      setActiveQuery(query);
      setPage(1); // Reset to first page on new search

      void (async () => {
        try {
          const searchQuery: SearchQuery = {
            query,
            filters: {
              courts: filters.court !== 'All Courts' ? [filters.court] : undefined,
              dateRange: filters.dateRange.from && filters.dateRange.to ? {
                from: filters.dateRange.from,
                to: filters.dateRange.to
              } : undefined,
              sections: filters.sections.length > 0 ? filters.sections : undefined,
              acts: filters.caseTypes.length > 0 ? filters.caseTypes : undefined
            },
            limit: 50,
            offset: 0
          };

          const response = await researchService.run(searchQuery);

          const mapped: LegalCase[] = response.results.map((d) => ({
            id: String(d.documentId ?? crypto.randomUUID()),
            caseName: String(d.title ?? 'Untitled'),
            court: String(d.court ?? 'Unknown Court'),
            date: String(d.date ?? new Date().toISOString().slice(0, 10)),
            citation: String(d.citation ?? ''),
            sections: Array.isArray(d.sections) ? d.sections.map(String) : [],
            caseType: 'Criminal',
            relevanceScore: Math.round(Number(d.relevanceScore ?? 0.5) * 100),
            summary: String(d.summary ?? ''),
            fullText: String(d.summary ?? '')
          }));

          setResults(mapped);
        } catch (error) {
          console.error('Research search failed:', error);
          setResults([]);
        }
      })();
    }
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSelection = (id: string) => {
    setSelectedResults(prev =>
      prev.includes(id) ? prev.filter(selectedId => selectedId !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectedResults.length === filteredResults.length) {
      setSelectedResults([]);
    } else {
      setSelectedResults(filteredResults.map(r => r.id));
    }
  };

  const selectedCaseObjects = useMemo(() => {
    return results.filter(c => selectedResults.includes(c.id));
  }, [results, selectedResults]);

  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
        Legal Research
      </Typography>
      <Card>
        <CardContent>
          <Typography color="text.secondary" variant="body2" sx={{ mb: 3 }}>
            Search precedents, statutes, and references with advanced filters and citation-ready
            output.
          </Typography>

          <SearchBar
            query={query}
            onQueryChange={setQuery}
            advancedEnabled={advancedEnabled}
            onAdvancedToggle={setAdvancedEnabled}
            onSearch={handleSearch}
          />

          <Collapse in={advancedEnabled} unmountOnExit>
            <AdvancedFilters filters={filters} onChange={setFilters} />
          </Collapse>
        </CardContent>
      </Card>

      {hasSearched && (
        <Box sx={{ mt: 2 }}>
          <ExportResultsPanel
            selectedCases={selectedCaseObjects}
            isExporting={isExporting}
            setIsExporting={setIsExporting}
            onClearSelection={() => { setSelectedResults([]); }}
          />

          <ResultsList
            results={paginatedResults}
            query={activeQuery}
            totalCount={filteredResults.length}
            selectedIds={selectedResults}
            onToggleSelection={handleToggleSelection}
            onToggleAll={handleToggleAll}
            isAllSelected={filteredResults.length > 0 && selectedResults.length === filteredResults.length}
            isExporting={isExporting}
          />

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 4, mb: 4, gap: 1 }}>
              {selectedResults.length > 0 && (
                <Chip
                  label={`${selectedResults.length} Selected`}
                  color="primary"
                  size="small"
                  variant="outlined"
                />
              )}
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="large"
                disabled={isExporting}
              />
            </Box>
          )}
        </Box>
      )}
    </Stack>
  );
};

export default LegalResearchPage;