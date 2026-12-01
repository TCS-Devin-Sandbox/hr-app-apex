import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Role } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { employeesColumns } from '../pages/data/apex-fields';
import { Employees } from '../pages/employees';
import { Requests } from '../pages/requests';
import { Report } from './report';

// APEX: f101 P2 Employees Edit column & Create button and P15 Requests Create button,
// export/f101/readable/application/pages/p00002.yaml:301,818 and p00015.yaml:588.
describe('Role-gated report columns and permission-gated Create buttons', () => {
  let http: HttpTestingController;
  let session: SessionService;

  function signIn(roles: Role[], permissions: Record<string, boolean>) {
    session.signIn('ALICE', 'pw').subscribe();
    const user = { userId: 2, username: 'ALICE', roles, role: roles[roles.length - 1] };
    http.expectOne({ method: 'POST', url: '/api/auth/login' }).flush({ token: 'tok', user });
    http.expectOne({ method: 'GET', url: '/api/me' }).flush({ ...user, navigation: [], permissions });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
  });
  afterEach(() => http.verify());

  it('hides role-gated report columns for anonymous users and shows them for EMPLOYEE', () => {
    const fixture = TestBed.createComponent(Report);
    fixture.componentRef.setInput('endpoint', 'employees');
    fixture.componentRef.setInput('columns', employeesColumns);
    fixture.detectChanges();
    http.expectOne(req => req.method === 'GET' && req.url === '/api/employees')
      .flush({ content: [{ employeeId: 1, firstName: 'Ada', lastName: 'Lovelace' }], page: 0, size: 20, totalElements: 1, totalPages: 1 });
    fixture.detectChanges();

    expect(fixture.componentInstance.visibleColumns().some(col => col.key === 'edit')).toBeFalse();
    expect(fixture.nativeElement.querySelector('a[href="/employees/1/edit"]')).toBeNull();

    signIn(['EMPLOYEE'], { 'employees.edit': true });
    fixture.detectChanges();
    expect(fixture.componentInstance.visibleColumns().some(col => col.key === 'edit')).toBeTrue();
    expect(fixture.nativeElement.querySelector('a[href="/employees/1/edit"]')).not.toBeNull();
  });

  it('gates Employees Create button on profile permissions["employees.edit"]', () => {
    const fixture = TestBed.createComponent(Employees);
    fixture.detectChanges();
    http.expectOne(req => req.url === '/api/employees').flush({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/employees/new"]')).toBeNull();

    signIn(['EMPLOYEE'], { 'employees.edit': false });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/employees/new"]')).toBeNull();

    signIn(['EMPLOYEE'], { 'employees.edit': true });
    fixture.detectChanges();
    const createLink = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a[href="/employees/new"]');
    expect(createLink?.textContent?.trim()).toBe('Create');
  });

  it('gates Requests Create button on profile permissions["requests.edit"]', () => {
    const fixture = TestBed.createComponent(Requests);
    fixture.detectChanges();
    http.expectOne(req => req.url === '/api/requests').flush({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/requests/new"]')).toBeNull();

    signIn(['EMPLOYEE'], { 'requests.edit': true });
    fixture.detectChanges();
    const createLink = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a[href="/requests/new"]');
    expect(createLink?.textContent?.trim()).toBe('Create');
  });
});
