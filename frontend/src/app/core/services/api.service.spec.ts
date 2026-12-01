import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Tasks } from '../../pages/tasks';
import { SessionInterceptor } from '../session-policy';
import { ApiService, errorsFrom, FieldError } from './api.service';
import { SessionService } from './session.service';

// APEX: f101 P2 report and P7 approval/error messages,
// export/f101/readable/application/pages/p00002.yaml:41 and export/f101/readable/application/pages/p00007.yaml:4113,4130.
// APEX: f101 P9999 Login, export/f101/readable/application/pages/p09999.yaml:281.
describe('Phase 2 HTTP contract', () => {
  let http: HttpTestingController;
  let api: ApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter([]),
        { provide: HTTP_INTERCEPTORS, useClass: SessionInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ApiService);
  });
  afterEach(() => http.verify());

  it('posts login and uses the returned bearer token for the profile', () => {
    const session = TestBed.inject(SessionService);
    session.signIn('ALICE', 'demo-password').subscribe();
    const login = http.expectOne({ method: 'POST', url: '/api/auth/login' });
    expect(login.request.body).toEqual({ username: 'ALICE', password: 'demo-password' });
    expect(login.request.headers.has('Authorization')).toBeFalse();
    const user = { userId: 2, username: 'ALICE', roles: ['EMPLOYEE', 'MANAGER'], role: 'MANAGER' };
    login.flush({ token: 'demo-token', user });
    const profile = http.expectOne({ method: 'GET', url: '/api/me' });
    expect(profile.request.headers.get('Authorization')).toBe('Bearer demo-token');
    profile.flush({ ...user, navigation: [], permissions: {} });
    expect(session.has('EMPLOYEE')).toBeTrue();
    expect(session.has('ADMIN')).toBeFalse();
  });

  it('binds search, sort and page in the report query', () => {
    api.call('employees', { query: { search: 'Demo Staff', sort: ['lastName,desc', 'employeeId'], page: 1, size: 10 } }).subscribe();
    const request = http.expectOne(req => req.method === 'GET' && req.url === '/api/employees');
    expect(request.request.params.get('search')).toBe('Demo Staff');
    expect(request.request.params.getAll('sort')).toEqual(['lastName,desc', 'employeeId']);
    expect(request.request.params.get('page')).toBe('1');
    expect(request.request.params.get('size')).toBe('10');
    expect(request.request.body).toBeNull();
    request.flush({ content: [] });
  });

  it('posts a request with the contract body and updates using a row version', () => {
    const data = { employeeId: 3, startDate: '2027-01-10', endDate: '2027-01-14', reason: 'Vacation' };
    api.call('createRequest', { query: { submit: false }, body: data }).subscribe();
    const create = http.expectOne({ method: 'POST', url: '/api/requests?submit=false' });
    expect(create.request.body).toEqual(data);
    create.flush({ requestId: 5, rowVersion: 'v1' });

    api.call('saveRequest', { path: { id: 5 }, query: { submit: true }, body: { ...data, rowVersion: 'v1' } }).subscribe();
    const save = http.expectOne({ method: 'PUT', url: '/api/requests/5?submit=true' });
    expect(save.request.body).toEqual({ ...data, rowVersion: 'v1' });
    save.flush({ requestId: 5, rowVersion: 'v2' });
  });

  it('preserves verbatim server field messages and the 409 guard diagnostic', () => {
    let errors: FieldError[] = [];
    api.call('createRequest', { body: {} }).subscribe({ error: error => errors = errorsFrom(error) });
    http.expectOne({ method: 'POST', url: '/api/requests' }).flush({
      message: 'Validation failed',
      fieldErrors: [{ field: 'startDate', message: 'Start Date must have some value.' }],
    }, { status: 400, statusText: 'Bad Request' });
    expect(errors).toEqual([{ field: 'startDate', message: 'Start Date must have some value.' }]);
    api.call('approve', { path: { id: 1 } }).subscribe({ error: error => errors = errorsFrom(error) });
    http.expectOne({ method: 'POST', url: '/api/tasks/1/approve' })
      .flush({ message: 'Guard diagnostic supplied by the API' }, { status: 409, statusText: 'Conflict' });
    expect(errors).toEqual([{ field: null, message: 'Guard diagnostic supplied by the API' }]);
  });

  it('shows the exported Task approved message returned by the API', () => {
    const fixture = TestBed.createComponent(Tasks);
    fixture.detectChanges();
    const tasks = () => http.expectOne(request => request.method === 'GET' && request.url === '/api/tasks');
    const row = { taskId: 5, subject: 'Request Approval', allowedOperations: ['APPROVE'] };
    const page = { content: [row], page: 0, size: 20, totalElements: 1, totalPages: 1 };
    tasks().flush(page);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    [...element.querySelectorAll('button')].find(button => button.textContent?.trim() === 'Approve')!.click();
    const approval = http.expectOne({ method: 'POST', url: '/api/tasks/5/approve' });
    expect(approval.request.body).toBeNull();
    approval.flush({ message: 'Task approved', task: { ...row, allowedOperations: [] } });
    tasks().flush({ ...page, content: [{ ...row, allowedOperations: [] }] });
    fixture.detectChanges();
    expect(element.querySelector('[role=status]')?.textContent?.trim()).toBe('Task approved');
  });
});
