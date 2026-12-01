import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { SessionService } from './core/services/session.service';

const publicNav = [
  { id: 'home', label: 'Home', path: '/', children: [] },
  { id: 'employees', label: 'Employees', path: '/employees', children: [
    { id: 'hierarchy', label: 'Hierarchy', path: '/employees/hierarchy' },
    { id: 'quick-edit', label: 'Quick Edit', path: '/employees/quick-edit' },
  ] },
  { id: 'departments', label: 'Departments', path: '/departments', children: [
    { id: 'locations', label: 'Locations', path: '/locations' },
  ] },
  { id: 'jobs', label: 'Job Titles', path: '/jobs', children: [
    { id: 'charts', label: 'Charts', path: '/jobs/charts' },
  ] },
  { id: 'requests', label: 'Requests', path: '/requests', children: [
    { id: 'calendar', label: 'Calendar', path: '/requests/calendar' },
  ] },
];

// APEX: f101 P0 Global Page, export/f101/readable/application/pages/p00000.yaml:3.
// APEX: f101 Navigation Menu and Navigation Bar, export/f101/readable/application/shared_components/lists.yaml:2,351.
// APEX: f101 Breadcrumb, export/f101/readable/application/shared_components/breadcrumbs.yaml:2.
// ASSUMPTION: A1, A2, A7 (public f101 sections and signed-in navigation from /me).
@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly navigation = computed(() => this.session.profile()?.navigation ?? publicNav);
  readonly menuOpen = signal(false);
  readonly location;
  constructor(readonly session: SessionService, private router: Router) {
    this.location = toSignal(router.events.pipe(filter(event => event instanceof NavigationEnd), map(() => {
      let current = router.routerState.snapshot.root;
      while (current.firstChild) current = current.firstChild;
      this.menuOpen.set(false);
      return { login: current.routeConfig?.path === 'login',
        crumbs: current.data['breadcrumb'] as readonly { label: string; path?: string }[] | undefined };
    })));
  }

  toggleMenu() { this.menuOpen.update(value => !value); }

  signOut() {
    this.session.clear();
    void this.router.navigate(['/login']);
  }
}
