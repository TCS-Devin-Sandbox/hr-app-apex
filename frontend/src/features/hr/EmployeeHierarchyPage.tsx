import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import PersonOutline from '@mui/icons-material/PersonOutline';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { employeeKeys, fetchHierarchy, type HierarchyNode } from './api';

function parentIds(nodes: HierarchyNode[], onlyRoots: boolean): string[] {
  const ids: string[] = [];
  const visit = (node: HierarchyNode, root: boolean) => {
    const children = node.children ?? [];
    if (children.length > 0 && (!onlyRoots || root)) ids.push(String(node.employeeId));
    if (!onlyRoots) children.forEach((child) => visit(child, false));
  };
  nodes.forEach((node) => visit(node, true));
  return ids;
}

function renderNode(node: HierarchyNode): ReactNode {
  return (
    <TreeItem
      key={node.employeeId}
      itemId={String(node.employeeId)}
      label={
        // tooltip column TOOLTIP = job title, icon fa-user
        <Stack direction="row" spacing={1} alignItems="center" title={node.jobTitle ?? undefined}>
          <PersonOutline fontSize="small" color="action" />
          <span>{node.employeeName}</span>
        </Stack>
      }
    >
      {(node.children ?? []).map(renderNode)}
    </TreeItem>
  );
}

/**
 * APEX page 4, Employee Hierarchy: tree of all employees (roots have no manager, opened first),
 * Expand All / Collapse All, a click on the name opens Employee Details.
 */
export default function EmployeeHierarchyPage() {
  const navigate = useNavigate();
  const { data, error, isPending, isError, refetch } = useQuery({ queryKey: employeeKeys.hierarchy, queryFn: ({ signal }) => fetchHierarchy(signal) });
  const [expanded, setExpanded] = useState<string[]>([]);
  const roots = useMemo(() => data ?? [], [data]);
  // STATUS 1: the root nodes start expanded, the others collapsed
  useEffect(() => setExpanded(parentIds(roots, true)), [roots]);

  return (
    <>
      <PageHeader title="Hierarchy" />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Button variant="outlined" onClick={() => setExpanded(parentIds(roots, false))}>
            Expand All
          </Button>
          <Button variant="outlined" onClick={() => setExpanded([])}>
            Collapse All
          </Button>
        </Stack>
        {isPending ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : roots.length === 0 ? (
          <Typography color="text.secondary">No data found.</Typography>
        ) : (
          <Box>
            <SimpleTreeView
              aria-label="Hierarchy"
              expandedItems={expanded}
              onExpandedItemsChange={(_event, ids) => setExpanded(ids)}
              expansionTrigger="iconContainer"
              onItemClick={(event, itemId) => {
                // the expand / collapse icon only toggles the node
                if ((event.target as HTMLElement).closest('.MuiTreeItem-iconContainer')) return;
                navigate(`/employees/${itemId}`);
              }}
            >
              {roots.map(renderNode)}
            </SimpleTreeView>
          </Box>
        )}
      </Paper>
    </>
  );
}
