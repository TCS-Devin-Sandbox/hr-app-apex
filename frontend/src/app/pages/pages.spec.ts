import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../environments/environment';
import { App } from '../app';
import { Role } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { Calendar } from './calendar';
import { Charts } from './charts';
import { departmentFields, employeeFields, locationFields, requestFields } from './data/apex-fields';
import { DepartmentForm } from './department-form';
import { Departments } from './departments';
import { DrillDown } from './drill-down';
import { EmployeeDetails } from './employee-details';
import { Hierarchy } from './hierarchy';
import { Home } from './home';
import { Jobs } from './jobs';
import { LocationForm } from './location-form';
import { Locations } from './locations';
import { LoginPage } from './login';
import { QuickEdit } from './quick-edit';
import { RequestForm } from './request-form';
import { TaskDetails } from './task-details';
import { Tasks } from './tasks';
import { WorkflowForm } from './workflow-form';
import { Workflows } from './workflows';

// APEX: f101 P0, P1, P4, P5, P6, P8, P9, P10, P11, P13, P14, P16, P17, P18, P19, P21 and shared LOVs,
// export/f101/readable/application/pages/p00000.yaml:3 and export/f101/readable/application/shared_components/lovs.yaml:2.
// ASSUMPTION: A35, A41.
describe('Page components and API contract coverage', () => {
  let http: HttpTestingController;
  let session: SessionService;

  const emptyPage = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 };

  function signIn(roles: Role[], navigation: { id: string; label: string; path: string; children: [] }[] = []) {
    session.signIn('ADMIN1', 'pw').subscribe();
    const user = { userId: 1, username: 'ADMIN1', roles, role: roles[roles.length - 1] };
    http.expectOne({ method: 'POST', url: '/api/auth/login' }).flush({ token: 'tok', user });
    http.expectOne({ method: 'GET', url: '/api/me' }).flush({ ...user, navigation, permissions: {} });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
  });
  afterEach(() => http.verify());

  it('shows Remember username only when persistent cookies are enabled', () => {
    const flag = environment.persistentCookiesEnabled;
    const key = 'hr-app-remembered-user';
    localStorage.setItem(key, 'DEMO');
    try {
      const disabled = TestBed.createComponent(LoginPage);
      disabled.detectChanges();
      expect(disabled.nativeElement.querySelector('#field-remember')).toBeNull();
      expect(disabled.nativeElement.querySelector('#field-username').value).toBe('');
      disabled.destroy();

      environment.persistentCookiesEnabled = true;
      spyOnProperty(navigator, 'cookieEnabled', 'get').and.returnValue(true);
      const enabled = TestBed.createComponent(LoginPage);
      enabled.detectChanges();
      const remember = enabled.nativeElement.querySelector('#field-remember') as HTMLInputElement;
      expect(remember.checked).toBeTrue();
      expect(enabled.nativeElement.querySelector('#field-username').value).toBe('DEMO');
      remember.click();
      expect(enabled.componentInstance.form.controls['remember'].value).toBeFalse();
    } finally {
      environment.persistentCookiesEnabled = flag;
      localStorage.removeItem(key);
    }
  });

  it('sends an unchanged fractional P22 salary and an explicitly edited salary in the batch body', () => {
    signIn(['EMPLOYEE']);
    const fixture = TestBed.createComponent(QuickEdit);
    const quickEdit = fixture.componentInstance;
    const employee = { employeeId: 3, rowVersion: 'v1', lastName: 'Staff', jobId: 'IT_PROG',
      hireDate: '2025-03-01', email: 'DEMO', salary: 5200.75 };
    quickEdit.stage(employee);
    for (const name of ['departments', 'managers', 'jobs']) http.expectOne('/api/lovs/' + name).flush([]);
    quickEdit.stage({ ...employee, employeeId: 4 });
    quickEdit.drafts()[0].form.controls['lastName'].setValue('Edited');
    quickEdit.drafts()[1].form.controls['salary'].setValue('5201.25');
    quickEdit.save();
    const batch = http.expectOne({ method: 'POST', url: '/api/employees/batch' });
    const updated = { ...employee, firstName: null, departmentId: null, managerId: null, commissionPct: null, phoneNumber: null };
    expect(batch.request.body).toEqual({
      created: [], updated: [{ ...updated, lastName: 'Edited' }, { ...updated, employeeId: 4, salary: 5201.25 }], deleted: [],
    });
    batch.flush({});
    http.expectOne(req => req.url === '/api/employees').flush(emptyPage);
  });

  it('shows the P7 due-date mask, offers five-minute clock values, and sends local ISO or null', async () => {
    signIn(['ADMIN', 'MANAGER', 'EMPLOYEE']);
    const fixture = TestBed.createComponent(TaskDetails);
    fixture.componentRef.setInput('id', '9');
    const root = fixture.nativeElement as HTMLElement;
    const detail = { task: { subject: 'Request Approval', dueOn: '2026-05-12T14:25:00', allowedOperations: ['SET_DUE_DATE'] },
      parameters: [], updatableParameters: [] };
    async function load() {
      fixture.detectChanges();
      http.expectOne('/api/tasks/9').flush(detail);
      await Promise.resolve();
      fixture.detectChanges();
      http.expectOne('/api/tasks/9/comments').flush([]);
      http.expectOne('/api/tasks/9/history').flush([]);
      fixture.detectChanges();
    }
    const button = (label: string, type: string) => [...root.querySelectorAll<HTMLButtonElement>(`button[type="${type}"]`)]
      .find(element => element.textContent?.trim() === label)!;
    await load();
    button('Change Due Date', 'button').click();
    fixture.detectChanges();
    const due = root.querySelector<HTMLInputElement>('#field-dueOn')!;
    expect(due.value).toBe('2026-05-12 14:25');
    expect(due.placeholder).toBe('YYYY-MM-DD HH24:MI');
    const time = root.querySelector<HTMLSelectElement>('select[aria-label="Choose time"]')!;
    expect(time.value).toBe('14:25');
    expect([...time.options].slice(0, 4).map(option => option.value)).toEqual(['', '00:00', '00:05', '00:10']);
    expect(time.options[288].value).toBe('23:55');
    due.value = '2026-05-12 25:00';
    due.dispatchEvent(new Event('input'));
    button('Change Due Date', 'submit').click();
    http.expectNone('/api/tasks/9/due-date');
    fixture.detectChanges();
    expect(root.textContent).toContain('New Due Date does not match format YYYY-MM-DD HH24:MI.');
    time.value = '14:30';
    time.dispatchEvent(new Event('change'));
    button('Change Due Date', 'submit').click();
    const change = http.expectOne({ method: 'POST', url: '/api/tasks/9/due-date' });
    expect(change.request.body).toEqual({ dueOn: '2026-05-12T14:30' });
    change.flush({});
    await load();
    button('Change Due Date', 'button').click();
    fixture.detectChanges();
    button('Clear', 'button').click();
    button('Change Due Date', 'submit').click();
    const clear = http.expectOne({ method: 'POST', url: '/api/tasks/9/due-date' });
    expect(clear.request.body).toEqual({ dueOn: null });
    clear.flush({});
  });

  it('renders public navigation in App shell and switches to /api/me navigation when signed in', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance.navigation().map(item => item.id)).toContain('employees');

    signIn(['EMPLOYEE', 'MANAGER', 'ADMIN'], [{ id: 'workflows', label: 'Workflows', path: '/workflows', children: [] }]);
    fixture.detectChanges();
    expect(fixture.componentInstance.navigation().map(item => item.id)).toEqual(['workflows']);
    fixture.componentInstance.signOut();
    expect(session.user()).toBeNull();
  });

  it('loads Home KPIs and five chart endpoints', async () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    http.expectOne('/api/dashboard/kpis').flush([{ title: 'Employees', value: '10', link: '/employees' }]);
    http.expectOne('/api/dashboard/employees-by-department').flush([{ departmentId: 10, departmentName: 'IT', totalEmployees: 5 }]);
    http.expectOne('/api/dashboard/employees-by-job').flush([{ jobId: 'IT_PROG', jobTitle: 'Programmer', totalEmployees: 5 }]);
    http.expectOne('/api/dashboard/employees-by-hire-year').flush([{ year: 2025, totalEmployees: 3 }]);
    http.expectOne('/api/dashboard/salary-growth').flush([{ departmentName: 'IT', points: [{ year: 2025, cumulativeSalary: 50000 }] }]);
    http.expectOne('/api/dashboard/salary-distribution').flush([{ departmentName: 'IT', minSalary: 4000, medianSalary: 5000, averageSalary: 5000, maxSalary: 6000 }]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Employees');
    expect(fixture.nativeElement.textContent).toContain('Employees Distribution by Department');
  });

  it('loads Hierarchy tree and supports expand/collapse', async () => {
    const fixture = TestBed.createComponent(Hierarchy);
    fixture.detectChanges();
    http.expectOne('/api/employees/hierarchy').flush([
      { employeeId: 1, employeeName: 'King', jobTitle: 'President', children: [{ employeeId: 2, employeeName: 'Kochhar', jobTitle: 'VP', children: [] }] },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.componentInstance.toggleAll(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Kochhar');
    fixture.componentInstance.toggleAll(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Kochhar');
  });

  it('loads EmployeeDetails sections and Navigate Up link', async () => {
    const fixture = TestBed.createComponent(EmployeeDetails);
    fixture.componentRef.setInput('id', '101');
    fixture.detectChanges();
    http.expectOne('/api/employees/101').flush({ employeeId: 101, firstName: 'Neena', lastName: 'Kochhar', managerId: 100 });
    http.expectOne('/api/employees/101/department').flush({ departmentId: 90, departmentName: 'Executive' });
    http.expectOne('/api/employees/101/job-history').flush([]);
    http.expectOne('/api/employees/101/hierarchy').flush([{ employeeId: 101, employeeName: 'Neena Kochhar', jobTitle: 'VP' }]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Neena Kochhar');
    expect((fixture.nativeElement as HTMLElement).querySelector('a[href="/employees/100"]')?.textContent?.trim()).toBe('Navigate Up');
  });

  it('loads Departments and DepartmentForm CRUD endpoints', () => {
    const listFixture = TestBed.createComponent(Departments);
    listFixture.detectChanges();
    http.expectOne(req => req.url === '/api/departments').flush(emptyPage);
    http.expectOne(req => req.url === '/api/departments/facets').flush({});

    signIn(['EMPLOYEE']);
    const formFixture = TestBed.createComponent(DepartmentForm);
    formFixture.componentRef.setInput('id', '10');
    formFixture.detectChanges();
    http.expectOne('/api/departments/10').flush({ departmentId: 10, departmentName: 'Administration', rowVersion: 'v1' });
    http.expectOne('/api/lovs/managers').flush([]);
    http.expectOne('/api/lovs/locations').flush([]);
    formFixture.detectChanges();
    expect(formFixture.nativeElement.textContent).toContain('Apply Changes');
  });

  it('loads Jobs master and Current/Past Employees detail reports', () => {
    const fixture = TestBed.createComponent(Jobs);
    fixture.detectChanges();
    http.expectOne(req => req.url === '/api/jobs').flush({
      content: [{ jobId: 'IT_PROG', jobTitle: 'Programmer', currentEmployees: 1, pastEmployees: 0 }],
      page: 0, size: 20, totalElements: 1, totalPages: 1,
    });
    fixture.detectChanges();
    fixture.componentInstance.select('IT_PROG');
    fixture.detectChanges();
    http.expectOne(req => req.url === '/api/jobs/IT_PROG/current-employees').flush(emptyPage);
    http.expectOne(req => req.url === '/api/jobs/IT_PROG/past-employees').flush(emptyPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Current Employees');
    expect(fixture.nativeElement.textContent).toContain('Past Employees');
  });

  it('loads Charts, DrillDown, Locations, LocationForm, and Calendar endpoints', async () => {
    const chartsFixture = TestBed.createComponent(Charts);
    chartsFixture.detectChanges();
    http.expectOne('/api/charts/employees-by-job').flush([{ jobTitle: 'Clerk', employeeCount: 2 }]);
    http.expectOne('/api/charts/average-salary-by-job').flush([{ jobTitle: 'Clerk', averageSalary: 3000 }]);
    http.expectOne('/api/charts/salary-range-by-job').flush([{ jobTitle: 'Clerk', minSalary: 2500, maxSalary: 3500 }]);
    await chartsFixture.whenStable();
    chartsFixture.detectChanges();
    expect(chartsFixture.nativeElement.textContent).toContain('Average Salary by Job Title');

    const drillFixture = TestBed.createComponent(DrillDown);
    drillFixture.componentRef.setInput('departmentId', '10');
    drillFixture.detectChanges();
    http.expectOne(req => req.url === '/api/dashboard/drill-down' && req.params.get('departmentId') === '10').flush(emptyPage);

    const locFixture = TestBed.createComponent(Locations);
    locFixture.detectChanges();
    http.expectOne(req => req.url === '/api/locations').flush(emptyPage);
    http.expectOne(req => req.url === '/api/locations/facets').flush({});

    signIn(['EMPLOYEE']);
    const locForm = TestBed.createComponent(LocationForm);
    locForm.componentRef.setInput('id', '1000');
    locForm.detectChanges();
    http.expectOne('/api/locations/1000').flush({ locationId: 1000, city: 'Roma', rowVersion: 'v1' });
    http.expectOne('/api/lovs/countries').flush([]);
    locForm.detectChanges();
    expect(locForm.nativeElement.textContent).toContain('Apply Changes');

    const calFixture = TestBed.createComponent(Calendar);
    calFixture.detectChanges();
    http.expectOne(req => req.url === '/api/calendar').flush([]);
  });

  it('renders RequestForm Transition History headings (A41) and participant task links', async () => {
    signIn(['EMPLOYEE', 'MANAGER']);
    const fixture = TestBed.createComponent(RequestForm);
    fixture.componentRef.setInput('id', '5');
    fixture.detectChanges();

    http.expectOne('/api/requests/5').flush({
      requestId: 5, status: 'Under Review', employeeId: 3, reason: 'Vacation',
      startDate: '2026-12-21', endDate: '2026-12-24', editable: false, rowVersion: 'v2',
    });
    http.expectOne('/api/lovs/employees').flush([{ value: '3', label: 'Demo Staff' }]);
    http.expectOne('/api/lovs/request-reasons').flush([{ value: 'Vacation', label: 'Vacation' }]);
    http.expectOne('/api/requests/5/history').flush([
      { fromStatus: 'Draft', toStatus: 'Under Review', event: 'SUBMIT', actor: 'DEMO', changedOn: '2026-12-01T10:00:00', comment: '' },
    ]);
    http.expectOne(req => req.url === '/api/tasks' && req.params.get('requestId') === '5').flush({
      content: [{ taskId: 9, allowedOperations: ['APPROVE', 'REJECT'] }], page: 0, size: 100, totalElements: 1, totalPages: 1,
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    for (const heading of ['Transition History', 'From', 'To', 'Event', 'Actor', 'Changed On', 'Comment']) {
      expect(text).toContain(heading);
    }
    expect((fixture.nativeElement as HTMLElement).querySelector('a[href="/tasks/9?action=APPROVE"]')).not.toBeNull();
  });

  it('loads Workflows, Tasks LOVs, and WorkflowForm operations', async () => {
    signIn(['EMPLOYEE', 'MANAGER', 'ADMIN']);
    const wfList = TestBed.createComponent(Workflows);
    wfList.detectChanges();
    http.expectOne(req => req.url === '/api/workflows').flush(emptyPage);
    http.expectOne('/api/lovs/workflow-states').flush([{ value: 'IN_PROGRESS', label: 'In Progress' }]);

    const taskList = TestBed.createComponent(Tasks);
    taskList.detectChanges();
    http.expectOne(req => req.url === '/api/tasks').flush(emptyPage);
    http.expectOne('/api/lovs/task-priorities').flush([{ value: '3', label: 'Medium' }]);
    http.expectOne('/api/lovs/task-states').flush([{ value: 'ASSIGNED', label: 'Assigned' }]);

    const wfForm = TestBed.createComponent(WorkflowForm);
    wfForm.componentRef.setInput('id', '42');
    wfForm.detectChanges();
    const detail = {
      workflow: { workflowId: 42, title: 'Request Workflow', stateLabel: 'In Progress', allowedOperations: ['SUSPEND', 'UPDATE_VARIABLE'] },
      activities: [{ activityId: 7, name: 'Approval', state: 'IN_PROGRESS' }],
      variables: [{ staticId: 'P_REASON', label: 'Reason', value: 'Vacation' }],
      parameters: [],
      history: [],
    };
    http.expectOne('/api/workflows/42').flush(detail);
    await wfForm.whenStable();
    wfForm.detectChanges();

    wfForm.componentInstance.activity.set(7);
    wfForm.detectChanges();
    http.expectOne('/api/workflows/42/activities/7/audit').flush([]);
    await wfForm.whenStable();

    wfForm.componentInstance.run('suspend');
    http.expectOne({ method: 'POST', url: '/api/workflows/42/suspend' }).flush({ message: 'Workflow suspended' });
    wfForm.detectChanges();
    http.expectOne('/api/workflows/42').flush(detail);
    http.expectOne('/api/workflows/42/activities/7/audit').flush([]);
    await wfForm.whenStable();
    wfForm.detectChanges();
    expect((wfForm.nativeElement as HTMLElement).querySelector('[role=status]')?.textContent?.trim()).toBe('Workflow suspended');
  });

  it('declares every form LOV against the /api/lovs/{name} contract', () => {
    const lovs = new Set(
      [...employeeFields, ...departmentFields, ...locationFields, ...requestFields]
        .map(field => field.lov)
        .filter((name): name is string => !!name),
    );
    expect([...lovs].sort()).toEqual(['countries', 'departments', 'employees', 'jobs', 'locations', 'managers', 'request-reasons']);
  });
});
