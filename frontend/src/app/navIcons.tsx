import type { ReactElement } from 'react';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AssignmentIcon from '@mui/icons-material/Assignment';
import BarChartIcon from '@mui/icons-material/BarChart';
import BusinessIcon from '@mui/icons-material/Business';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ChecklistIcon from '@mui/icons-material/Checklist';
import CircleIcon from '@mui/icons-material/Circle';
import HomeIcon from '@mui/icons-material/Home';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import PeopleIcon from '@mui/icons-material/People';
import PlaceIcon from '@mui/icons-material/Place';
import SchemaIcon from '@mui/icons-material/Schema';
import WorkIcon from '@mui/icons-material/Work';

// Font APEX icon names of lists.yaml -> Material icons.
const ICONS: Record<string, ReactElement> = {
  'fa-home': <HomeIcon />,
  'fa-users': <PeopleIcon />,
  'fa-tree-org': <AccountTreeIcon />,
  'fa-user-wrench': <ManageAccountsIcon />,
  'fa-building-o': <BusinessIcon />,
  'fa-map-marker-o': <PlaceIcon />,
  'fa-suitcase': <WorkIcon />,
  'fa-combo-chart': <BarChartIcon />,
  'fa-clipboard-list': <AssignmentIcon />,
  'fa-calendar-user': <CalendarMonthIcon />,
  'fa-tasks': <ChecklistIcon />,
  'fa-workflow': <SchemaIcon />,
};

export function navIcon(name: string): ReactElement {
  return ICONS[name] ?? <CircleIcon fontSize="small" />;
}
