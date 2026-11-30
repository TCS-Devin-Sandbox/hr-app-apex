import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import PersonOutline from '@mui/icons-material/PersonOutline';
import WorkOutline from '@mui/icons-material/WorkOutline';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import MuiLink from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { isApiError } from '../../api';
import { useBreadcrumbLabel } from '../../app/breadcrumbs';
import { NotFoundPage } from '../../app/NotFoundPage';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { formatIsoDate } from '../../lib/format';
import { employeeKeys, fetchEmployee, fetchEmployeeChain, fetchEmployeeDepartment, fetchJobHistory, type ChainNode } from './api';
import { formatSalary } from './format';

type Pair = [label: string, value: ReactNode];

function Pairs({ label, pairs }: { label: string; pairs: Pair[] }) {
  return (
    <Box component="dl" aria-label={label} sx={{ m: 0, display: 'grid', gridTemplateColumns: 'minmax(120px, max-content) 1fr', columnGap: 2, rowGap: 1 }}>
      {pairs.map(([name, value]) => (
        <Box key={name} sx={{ display: 'contents' }}>
          <Typography component="dt" variant="body2" color="text.secondary">
            {name}
          </Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0 }}>
            {value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function Section<T>({ query, children }: { query: { data: T | undefined; error: unknown; isPending: boolean; isError: boolean; refetch: () => unknown }; children: (data: T) => ReactNode }) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  return <>{children(query.data as T)}</>;
}

/** Management chain, top manager first and the employee of the page as the deepest node. */
function Chain({ nodes, currentId }: { nodes: ChainNode[]; currentId: number }) {
  if (nodes.length === 0) return <Typography color="text.secondary">No data found.</Typography>;
  return (
    <Box component="ul" aria-label="Hierarchy" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {nodes.map((node, index) => (
        <Box component="li" key={node.employeeId} sx={{ pl: index * 3, py: 0.5 }}>
          <Stack direction="row" spacing={1} alignItems="center" title={node.jobTitle ?? undefined}>
            <PersonOutline fontSize="small" color="action" />
            <MuiLink component={Link} to={`/employees/${node.employeeId}`} underline="hover" sx={{ fontWeight: node.employeeId === currentId ? 600 : undefined }}>
              {node.employeeName}
            </MuiLink>
          </Stack>
        </Box>
      ))}
    </Box>
  );
}

const TABS = [
  { label: 'Department', icon: <ApartmentOutlined fontSize="small" /> },
  { label: 'Hierarchy', icon: <AccountTreeOutlined fontSize="small" /> },
  { label: 'Job History', icon: <WorkOutline fontSize="small" /> },
];

/**
 * APEX page 5, Employee Details: read-only "Details" in the left column and the regions
 * Department, Hierarchy and Job History as tabs. An unknown id shows the not-found page (U7).
 */
export default function EmployeeDetailsPage() {
  const id = Number(useParams().id);
  const validId = Number.isInteger(id);
  const [tab, setTab] = useState(0);
  const employee = useQuery({ queryKey: employeeKeys.one(id), queryFn: ({ signal }) => fetchEmployee(id, signal), enabled: validId });
  const found = employee.data !== undefined;
  const department = useQuery({ queryKey: employeeKeys.department(id), queryFn: ({ signal }) => fetchEmployeeDepartment(id, signal), enabled: found });
  const chain = useQuery({ queryKey: employeeKeys.chain(id), queryFn: ({ signal }) => fetchEmployeeChain(id, signal), enabled: found });
  const history = useQuery({ queryKey: employeeKeys.jobHistory(id), queryFn: ({ signal }) => fetchJobHistory(id, signal), enabled: found });

  const row = employee.data;
  // Oracle concatenation: a missing first name gives " Last"
  const name = row ? `${row.firstName ?? ''} ${row.lastName ?? ''}` : null;
  useBreadcrumbLabel(name);

  if (!validId || (isApiError(employee.error) && employee.error.isNotFound)) return <NotFoundPage message="The employee you requested does not exist." />;
  if (employee.isError) return <ErrorState error={employee.error} onRetry={() => void employee.refetch()} />;
  if (!row) return <LoadingState />;

  return (
    <>
      <PageHeader
        title={name ?? ''}
        actions={
          <IconButton component={Link} to="/employees" aria-label="Navigate Up" title="Navigate Up">
            <ArrowUpward />
          </IconButton>
        }
      />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="flex-start">
        <Paper variant="outlined" sx={{ p: 2, width: { xs: '100%', md: 340 }, flexShrink: 0 }}>
          <Typography component="h2" variant="subtitle1" sx={{ mb: 1.5, fontWeight: 600 }}>
            Details
          </Typography>
          <Pairs
            label="Details"
            pairs={[
              ['Employee Id', row.employeeId],
              ['First Name', row.firstName],
              ['Last Name', row.lastName],
              ['Email', row.email],
              ['Department', row.departmentName],
              ['Job', row.jobTitle],
              ['Hire Date', formatIsoDate(row.hireDate)],
              ['Salary', formatSalary(row.salary)],
              ['Phone Number', row.phoneNumber],
              ['Manager', row.managerName],
            ]}
          />
        </Paper>
        <Paper variant="outlined" sx={{ flex: 1, width: '100%', minWidth: 0 }}>
          <Tabs value={tab} onChange={(_event, value: number) => setTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            {TABS.map((entry) => (
              <Tab key={entry.label} label={entry.label} icon={entry.icon} iconPosition="start" sx={{ minHeight: 48 }} />
            ))}
          </Tabs>
          <Box role="tabpanel" aria-label={TABS[tab].label} sx={{ p: 2, overflowX: 'auto' }}>
            {tab === 0 && (
              <Section query={department}>
                {(data) =>
                  data ? (
                    <Pairs
                      label="Department"
                      pairs={[
                        ['Department Id', data.departmentId],
                        ['Department Name', data.departmentName],
                        ['Department Manager', data.managerName],
                        ['Street Address', data.streetAddress],
                        ['Postal Code', data.postalCode],
                        ['City', data.city],
                        ['State Province', data.stateProvince],
                        ['Country Name', data.countryName],
                        ['Region Name', data.regionName],
                      ]}
                    />
                  ) : (
                    <Typography color="text.secondary">No data found.</Typography>
                  )
                }
              </Section>
            )}
            {tab === 1 && <Section query={chain}>{(data) => <Chain nodes={data} currentId={id} />}</Section>}
            {tab === 2 && (
              <Section query={history}>
                {(data) =>
                  data.length === 0 ? (
                    <Typography color="text.secondary">No data found.</Typography>
                  ) : (
                    <Table size="small" aria-label="Job History">
                      <TableHead>
                        <TableRow>
                          {['Start Date', 'End Date', 'Years', 'Job', 'Department'].map((heading) => (
                            <TableCell key={heading} sx={{ fontWeight: 600 }}>
                              {heading}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.map((entry, index) => (
                          <TableRow key={index}>
                            <TableCell>{formatIsoDate(entry.startDate)}</TableCell>
                            <TableCell>{formatIsoDate(entry.endDate)}</TableCell>
                            <TableCell>{entry.years}</TableCell>
                            <TableCell>{entry.jobTitle}</TableCell>
                            <TableCell>{entry.departmentName}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )
                }
              </Section>
            )}
          </Box>
        </Paper>
      </Stack>
    </>
  );
}
