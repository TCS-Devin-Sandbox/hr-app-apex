import { Link, matchPath, useLocation } from 'react-router-dom';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { useAuth, type NavItem } from '../auth/AuthContext';
import { navIcon } from './navIcons';

function allPaths(items: NavItem[]): string[] {
  return items.flatMap((item) => [item.path, ...allPaths(item.children)]);
}

/** An entry with exactly this path wins over a pattern (`/requests/calendar` is not `/requests/:id`). */
function isCurrent(item: NavItem, pathname: string, exactPaths: string[]): boolean {
  if (exactPaths.includes(pathname)) return item.path === pathname;
  const patterns = item.activePaths.length > 0 ? item.activePaths : [item.path];
  return patterns.some((pattern) => matchPath({ path: pattern, end: true }, pathname) !== null);
}

function Entries({ items, depth, onNavigate }: { items: NavItem[]; depth: number; onNavigate?: () => void }) {
  const { hasRole, navigation } = useAuth();
  const exactPaths = allPaths(navigation);
  const { pathname } = useLocation();
  return (
    <>
      {items
        .filter((item) => hasRole(item.requiredRole))
        .map((item) => {
          const current = isCurrent(item, pathname, exactPaths);
          return (
            <li key={item.id}>
              <ListItemButton component={Link} to={item.path} selected={current} aria-current={current ? 'page' : undefined} onClick={onNavigate} sx={{ pl: 2 + depth * 2 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>{navIcon(item.icon)}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
              {item.children.length > 0 && (
                <List component="ul" disablePadding>
                  <Entries items={item.children} depth={depth + 1} onNavigate={onNavigate} />
                </List>
              )}
            </li>
          );
        })}
    </>
  );
}

/**
 * Side menu = the "Navigation Menu" list of lists.yaml. The entries come from `GET /api/me`, which
 * sends only what the role may see (Tasks: MANAGER, Workflows: ADMIN); `requiredRole` is checked again here.
 */
export function NavMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { navigation } = useAuth();
  return (
    <nav aria-label="Navigation Menu">
      <List component="ul">
        <Entries items={navigation} depth={0} onNavigate={onNavigate} />
      </List>
    </nav>
  );
}
