import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { QueryParams } from '../../api';
import type { Facets } from './api';

export interface FacetDef {
  /** query parameter of the list and facets endpoints, and key of the facets answer */
  name: string;
  label: string;
}

export interface FacetState {
  search: string;
  selected: Record<string, string[]>;
}

export const EMPTY_FACETS: FacetState = { search: '', selected: {} };

/** Query parameters of the list and facets endpoints for the current search and facet selection. */
export function facetParams(state: FacetState): QueryParams {
  return { search: state.search, ...state.selected };
}

export const hasFacetSelection = (state: FacetState) => state.search !== '' || Object.values(state.selected).some((values) => values.length > 0);

/** APEX shows 7 entries of a facet and the rest behind "Show More". */
const MAX_ENTRIES = 7;

interface FacetedSearchProps {
  facets: readonly FacetDef[];
  /** answer of `/…/facets`: values with counts for the current selection */
  values: Facets | undefined;
  state: FacetState;
  onChange: (state: FacetState) => void;
}

/**
 * The "Search" region of the faceted-search pages 6 and 11: a row search and checkbox groups with
 * counts. Every change is sent to the backend; nothing is filtered in the browser.
 */
export function FacetedSearch({ facets, values, state, onChange }: FacetedSearchProps) {
  const [draft, setDraft] = useState(state.search);
  useEffect(() => setDraft(state.search), [state.search]);
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});

  const toggle = (name: string, value: string) => {
    const current = state.selected[name] ?? [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    onChange({ ...state, selected: { ...state.selected, [name]: next } });
  };

  return (
    <Paper variant="outlined" component="section" aria-label="Search" sx={{ p: 2, width: { xs: '100%', md: 280 }, flexShrink: 0 }}>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <TextField
          size="small"
          type="search"
          placeholder="Search"
          fullWidth
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onChange({ ...state, search: draft.trim() });
          }}
          slotProps={{ htmlInput: { 'aria-label': 'Search' } }}
        />
        <Button variant="outlined" onClick={() => onChange({ ...state, search: draft.trim() })}>
          Go
        </Button>
      </Stack>
      {facets.map((facet) => {
        const selected = state.selected[facet.name] ?? [];
        // zero-count entries are hidden; a checked value stays visible so that it can be unchecked
        const entries = (values?.[facet.name] ?? []).filter((entry) => entry.value != null && ((entry.count ?? 0) > 0 || selected.includes(entry.value)));
        const visible = showAll[facet.name] ? entries : entries.slice(0, MAX_ENTRIES);
        return (
          <Box key={facet.name} component="fieldset" sx={{ border: 0, p: 0, m: 0, mb: 2 }}>
            <Typography component="legend" variant="subtitle2" sx={{ fontWeight: 600 }}>
              {facet.label}
            </Typography>
            <FormGroup>
              {visible.map((entry) => (
                <FormControlLabel
                  key={entry.value}
                  control={<Checkbox size="small" checked={selected.includes(entry.value!)} onChange={() => toggle(facet.name, entry.value!)} />}
                  label={
                    <Typography variant="body2">
                      {entry.value}{' '}
                      <Typography component="span" variant="caption" color="text.secondary">
                        ({entry.count})
                      </Typography>
                    </Typography>
                  }
                />
              ))}
            </FormGroup>
            {entries.length > MAX_ENTRIES && (
              <Link component="button" type="button" variant="body2" onClick={() => setShowAll((all) => ({ ...all, [facet.name]: !all[facet.name] }))}>
                {showAll[facet.name] ? 'Show Less' : 'Show More'}
              </Link>
            )}
          </Box>
        );
      })}
    </Paper>
  );
}

interface ActiveFacetsProps {
  facets: readonly FacetDef[];
  state: FacetState;
  onChange: (state: FacetState) => void;
  /** total row count of the result */
  total: number | undefined;
}

/** The "Button Bar" region: total row count, the current facets as removable chips and RESET. */
export function ActiveFacets({ facets, state, onChange, total }: ActiveFacetsProps) {
  return (
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ mb: 2 }}>
      {total !== undefined && (
        <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
          {`${total} ${total === 1 ? 'result' : 'results'}`}
        </Typography>
      )}
      {state.search !== '' && <Chip size="small" label={`Search: ${state.search}`} onDelete={() => onChange({ ...state, search: '' })} />}
      {facets.flatMap((facet) =>
        (state.selected[facet.name] ?? []).map((value) => (
          <Chip
            key={`${facet.name}-${value}`}
            size="small"
            label={`${facet.label}: ${value}`}
            onDelete={() => onChange({ ...state, selected: { ...state.selected, [facet.name]: state.selected[facet.name].filter((v) => v !== value) } })}
          />
        )),
      )}
      <Box sx={{ flex: 1 }} />
      <Button variant="outlined" onClick={() => onChange(EMPTY_FACETS)}>
        Reset
      </Button>
    </Stack>
  );
}
