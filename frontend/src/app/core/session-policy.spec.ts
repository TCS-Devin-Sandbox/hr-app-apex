import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { ApiService, Role } from './services/api.service';
import { SessionService } from './services/session.service';
import { RoleGuard, SessionInterceptor } from './session-policy';

// APEX: f101 authorization schemes and authentication,
// export/f101/readable/application/shared_components/authorizations.yaml:2 and authentications.yaml:20.
// ASSUMPTION: A2, A7, A19, A31, A32.
describe('Session policy guard and interceptor', () => {
  let http: HttpTestingController;
  let api: ApiService;
  let session: SessionService;
  let router: Router;

  function signInAs(roles: Role[]) {
    session.signIn('USER1', 'pw').subscribe();
    const user = { userId: 1, username: 'USER1', roles, role: roles[roles.length - 1] };
    http.expectOne({ method: 'POST', url: '/api/auth/login' }).flush({ token: 'jwt-token', user });
    http.expectOne({ method: 'GET', url: '/api/me' }).flush({ ...user, navigation: [], permissions: {} });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter([]),
        { provide: HTTP_INTERCEPTORS, useClass: SessionInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ApiService);
    session = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
  });
  afterEach(() => http.verify());

  it('redirects anonymous users to /login with returnTo in RoleGuard', () => {
    const route = { data: { role: 'ADMIN' } } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/workflows' } as RouterStateSnapshot;
    const result = TestBed.inject(RoleGuard).canActivate(route, state);
    expect(result instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(result as UrlTree)).toBe('/login?returnTo=%2Fworkflows');
  });

  it('redirects authenticated users lacking the required role to / and allows matching roles', () => {
    signInAs(['EMPLOYEE', 'MANAGER']);
    const adminRoute = { data: { role: 'ADMIN' } } as unknown as ActivatedRouteSnapshot;
    const managerRoute = { data: { role: 'MANAGER' } } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/workflows' } as RouterStateSnapshot;

    const denied = TestBed.inject(RoleGuard).canActivate(adminRoute, state);
    expect(denied instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(denied as UrlTree)).toBe('/');

    const allowed = TestBed.inject(RoleGuard).canActivate(managerRoute, state);
    expect(allowed).toBeTrue();
  });

  it('clears session, sets notice, and redirects to /login on 401 responses', () => {
    signInAs(['EMPLOYEE']);
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    api.call('requests').subscribe({ error: () => undefined });
    const req = http.expectOne({ method: 'GET', url: '/api/requests' });
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    req.flush({ message: 'Authentication required' }, { status: 401, statusText: 'Unauthorized' });

    expect(session.user()).toBeNull();
    expect(session.token()).toBe('');
    expect(session.notice()).toBe('Authentication required');
    expect(nav).toHaveBeenCalledWith(['/login'], { queryParams: { returnTo: router.url } });
  });

  it('preserves session and sets notice without redirecting on 403 responses', () => {
    signInAs(['EMPLOYEE']);
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    api.call('workflows').subscribe({ error: () => undefined });
    http.expectOne({ method: 'GET', url: '/api/workflows' })
      .flush({ message: 'Access denied' }, { status: 403, statusText: 'Forbidden' });

    expect(session.user()?.username).toBe('USER1');
    expect(session.token()).toBe('jwt-token');
    expect(session.notice()).toBe('Access denied');
    expect(nav).not.toHaveBeenCalled();
  });
});
