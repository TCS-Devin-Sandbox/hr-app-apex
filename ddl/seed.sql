-- DEMO DATA. Fictional records for local development. No source row export is available.
-- Request reasons/statuses use the f101 P16 LOV/default and active workflow literals.
BEGIN;

INSERT INTO regions (region_id, region_name)
VALUES (1, 'Demo Region');

INSERT INTO countries (country_id, country_name, region_id)
VALUES ('DM', 'Demo Country', 1);

INSERT INTO locations (street_address, city, country_id, latitude, longitude)
VALUES ('1 Demo Way', 'Demo City', 'DM', 45, 9);

INSERT INTO departments (department_name, location_id)
SELECT 'Demo Operations', location_id FROM locations WHERE city = 'Demo City';

INSERT INTO jobs (job_id, job_title, min_salary, max_salary)
VALUES ('DEMO_MGR', 'Demo Manager', 7000, 15000),
       ('DEMO_STAFF', 'Demo Staff', 3000, 8500),
       ('DEMO_OPEN', 'Demo Open Position', 2500, 6000);

INSERT INTO employees (first_name, last_name, email, hire_date, job_id, salary, department_id)
SELECT 'Demo', 'Manager', 'manager@example.test', DATE '2022-01-10', 'DEMO_MGR', 10000, department_id
FROM departments WHERE department_name = 'Demo Operations';

UPDATE departments
SET manager_id = (SELECT employee_id FROM employees WHERE email = 'manager@example.test')
WHERE department_name = 'Demo Operations';

INSERT INTO employees (first_name, last_name, email, hire_date, job_id, salary, manager_id, department_id)
SELECT 'Demo', 'Employee', 'employee@example.test', DATE '2023-01-10', 'DEMO_STAFF',
       5000, manager_id, department_id
FROM departments WHERE department_name = 'Demo Operations';

INSERT INTO job_history (employee_id, start_date, end_date, job_id, department_id)
SELECT employee_id, DATE '2022-01-10', DATE '2022-12-31', 'DEMO_STAFF', department_id
FROM employees WHERE email = 'manager@example.test';

INSERT INTO requests (employee_id, start_date, end_date, reason)
SELECT employee_id, DATE '2026-07-13', DATE '2026-07-13', 'Medical Appointment'
FROM employees WHERE email = 'employee@example.test';

INSERT INTO requests (employee_id, start_date, end_date, reason, status)
SELECT employee_id, DATE '2026-08-10', DATE '2026-08-12', 'Vacation', 'Under Review'
FROM employees WHERE email = 'employee@example.test';

COMMIT;
