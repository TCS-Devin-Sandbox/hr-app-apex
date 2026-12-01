-- PostgreSQL 14+ schema for APEX HR. Decisions and evidence are in docs/schema-decisions.md.
-- ASSUMPTION: A1. f101 is the baseline. f102 differs in access and workflow behavior.

-- RECONSTRUCTED: export/f101/readable/application/pages/p00005.yaml:894–901
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE regions (
    region_id integer,
    region_name varchar,
    PRIMARY KEY (region_id)
);

COMMENT ON TABLE regions IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:894–901';
COMMENT ON COLUMN regions.region_id IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:901';
COMMENT ON COLUMN regions.region_name IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:895';

-- RECONSTRUCTED: export/f101/readable/application/shared_components/lovs.yaml:63–71
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE countries (
    country_id varchar,
    country_name varchar,
    region_id integer,
    PRIMARY KEY (country_id),
    FOREIGN KEY (region_id) REFERENCES regions (region_id)
);

COMMENT ON TABLE countries IS 'APEX f101: export/f101/readable/application/shared_components/lovs.yaml:63–71';
COMMENT ON COLUMN countries.country_id IS 'APEX f101: export/f101/readable/application/shared_components/lovs.yaml:70';
COMMENT ON COLUMN countries.country_name IS 'APEX f101: export/f101/readable/application/shared_components/lovs.yaml:71';
COMMENT ON COLUMN countries.region_id IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:901';

-- RECONSTRUCTED: export/f101/readable/application/pages/p00014.yaml:54
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE locations (
    location_id integer GENERATED ALWAYS AS IDENTITY,
    street_address varchar(40),
    postal_code varchar(12),
    city varchar(30) NOT NULL,
    state_province varchar(25),
    country_id varchar,
    latitude numeric,
    longitude numeric,
    PRIMARY KEY (location_id),
    FOREIGN KEY (country_id) REFERENCES countries (country_id)
);

COMMENT ON TABLE locations IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:54';
COMMENT ON COLUMN locations.location_id IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:170–173';
COMMENT ON COLUMN locations.street_address IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:220–229';
COMMENT ON COLUMN locations.postal_code IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:280–289';
COMMENT ON COLUMN locations.city IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:340–349';
COMMENT ON COLUMN locations.state_province IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:400–409';
COMMENT ON COLUMN locations.country_id IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:464–473';
COMMENT ON COLUMN locations.latitude IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:521–530';
COMMENT ON COLUMN locations.longitude IS 'APEX f101: export/f101/readable/application/pages/p00014.yaml:578–587';

-- RECONSTRUCTED: export/f101/readable/application/pages/p00013.yaml:54
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE departments (
    department_id integer GENERATED ALWAYS AS IDENTITY,
    department_name varchar(30) NOT NULL,
    manager_id integer,
    location_id integer,
    PRIMARY KEY (department_id),
    FOREIGN KEY (location_id) REFERENCES locations (location_id)
);

COMMENT ON TABLE departments IS 'APEX f101: export/f101/readable/application/pages/p00013.yaml:54';
COMMENT ON COLUMN departments.department_id IS 'APEX f101: export/f101/readable/application/pages/p00013.yaml:170–173';
COMMENT ON COLUMN departments.department_name IS 'APEX f101: export/f101/readable/application/pages/p00013.yaml:220–229';
COMMENT ON COLUMN departments.manager_id IS 'APEX f101: export/f101/readable/application/pages/p00013.yaml:284–293';
COMMENT ON COLUMN departments.location_id IS 'APEX f101: export/f101/readable/application/pages/p00013.yaml:348–357';

-- RECONSTRUCTED: export/f101/readable/application/shared_components/lovs.yaml:108–116
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE jobs (
    job_id varchar(10),
    job_title varchar(35) NOT NULL,
    min_salary numeric,
    max_salary numeric,
    PRIMARY KEY (job_id)
);

COMMENT ON TABLE jobs IS 'APEX f101: export/f101/readable/application/shared_components/lovs.yaml:108–116';
COMMENT ON COLUMN jobs.job_id IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:720–766';
COMMENT ON COLUMN jobs.job_title IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:775–817';
COMMENT ON COLUMN jobs.min_salary IS 'APEX f101: export/f101/readable/application/pages/p00009.yaml:452';
COMMENT ON COLUMN jobs.max_salary IS 'APEX f101: export/f101/readable/application/pages/p00009.yaml:453';

-- RECONSTRUCTED: export/f101/readable/application/pages/p00003.yaml:54
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
-- ASSUMPTION: A20. P22 Quick Edit allows null first_name, salary and department_id; P3 requires them in the form.
CREATE TABLE employees (
    employee_id integer GENERATED ALWAYS AS IDENTITY,
    first_name varchar(20),
    last_name varchar(25) NOT NULL,
    email varchar(25) NOT NULL,
    phone_number varchar(20),
    hire_date date NOT NULL,
    job_id varchar(10) NOT NULL,
    salary numeric,
    commission_pct numeric,
    manager_id integer,
    department_id integer,
    PRIMARY KEY (employee_id),
    FOREIGN KEY (job_id) REFERENCES jobs (job_id),
    FOREIGN KEY (manager_id) REFERENCES employees (employee_id),
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
);

COMMENT ON TABLE employees IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:54';
COMMENT ON COLUMN employees.employee_id IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:170–173';
COMMENT ON COLUMN employees.first_name IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:220–229, export/f101/readable/application/pages/p00022.yaml:284–290';
COMMENT ON COLUMN employees.last_name IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:280–289';
COMMENT ON COLUMN employees.email IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:340–349';
COMMENT ON COLUMN employees.phone_number IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:400–409';
COMMENT ON COLUMN employees.hire_date IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:435–471';
COMMENT ON COLUMN employees.job_id IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:521–535, export/f101/readable/application/pages/p00008.yaml:720–766';
COMMENT ON COLUMN employees.salary IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:580–593, export/f101/readable/application/pages/p00022.yaml:618–623';
COMMENT ON COLUMN employees.commission_pct IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:641–650';
COMMENT ON COLUMN employees.manager_id IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:705–714';
COMMENT ON COLUMN employees.department_id IS 'APEX f101: export/f101/readable/application/pages/p00003.yaml:764–778, export/f101/readable/application/pages/p00022.yaml:763–774';

-- RECONSTRUCTED: export/f101/readable/application/pages/p00005.yaml:616–629
-- ASSUMPTION: A3. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE job_history (
    employee_id integer,
    start_date date,
    end_date date,
    job_id varchar(10),
    department_id integer,
    FOREIGN KEY (employee_id) REFERENCES employees (employee_id),
    FOREIGN KEY (job_id) REFERENCES jobs (job_id),
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
);

COMMENT ON TABLE job_history IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:616–629';
COMMENT ON COLUMN job_history.employee_id IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:629, export/f101/readable/application/pages/p00008.yaml:1129';
COMMENT ON COLUMN job_history.start_date IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:620, export/f101/readable/application/pages/p00005.yaml:792';
COMMENT ON COLUMN job_history.end_date IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:621, export/f101/readable/application/pages/p00005.yaml:827';
COMMENT ON COLUMN job_history.job_id IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:627, export/f101/readable/application/pages/p00008.yaml:720–766';
COMMENT ON COLUMN job_history.department_id IS 'APEX f101: export/f101/readable/application/pages/p00005.yaml:626';

-- RECONSTRUCTED: export/f101/readable/application/pages/p00016.yaml:54
-- ASSUMPTION: A4. Column, key and relationship choices are proposed in docs/schema-decisions.md.
CREATE TABLE requests (
    request_id bigint GENERATED ALWAYS AS IDENTITY,
    employee_id integer NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    reason varchar NOT NULL,
    status varchar DEFAULT 'Draft',
    created timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP(0),
    updated timestamp(0) without time zone,
    PRIMARY KEY (request_id),
    FOREIGN KEY (employee_id) REFERENCES employees (employee_id)
);

COMMENT ON TABLE requests IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:54';
COMMENT ON COLUMN requests.request_id IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:170–173';
COMMENT ON COLUMN requests.employee_id IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:219–233';
COMMENT ON COLUMN requests.start_date IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:259, export/f101/readable/application/pages/p00016.yaml:286–295';
COMMENT ON COLUMN requests.end_date IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:321, export/f101/readable/application/pages/p00016.yaml:348–357';
COMMENT ON COLUMN requests.reason IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:406–421';
COMMENT ON COLUMN requests.status IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:474–481';
COMMENT ON COLUMN requests.created IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:524–532';
COMMENT ON COLUMN requests.updated IS 'APEX f101: export/f101/readable/application/pages/p00016.yaml:577–585';

-- ASSUMPTION: A3. P13's MANAGERS LOV and P5 department report expose the relationship.
-- export/f101/readable/application/pages/p00013.yaml:284–293, export/f101/readable/application/pages/p00005.yaml:889, export/f101/readable/application/shared_components/lovs.yaml:13–23
ALTER TABLE departments
    ADD FOREIGN KEY (manager_id) REFERENCES employees (employee_id);

-- RECONSTRUCTED: export/f101/readable/application/pages/p00008.yaml:629–631
-- ASSUMPTION: A5. Retain every job, including jobs with no current or historical employees.
CREATE VIEW job_details_view AS
SELECT j.job_id,
       j.job_title,
       -- PROPOSED RULE (A5): Count employees whose current job ID matches the job -- needs approval
       COALESCE(current_staff.employee_count, 0) AS current_employees,
       -- PROPOSED RULE (A5): Count job history rows for the job, including repeat assignments -- needs approval
       COALESCE(past_staff.assignment_count, 0) AS past_employees,
       -- PROPOSED RULE (A5): Use the job's configured minimum salary as in the P9 Min chart -- needs approval
       j.min_salary AS min_salary,
       -- PROPOSED RULE (A5): Average non-null salaries of current employees for the job, NULL when none -- needs approval
       current_staff.average_salary AS avg_salary,
       -- PROPOSED RULE (A5): Use the job's configured maximum salary as in the P9 Max chart -- needs approval
       j.max_salary AS max_salary
FROM jobs j
LEFT JOIN (
    SELECT job_id, count(*) AS employee_count, avg(salary) AS average_salary
    FROM employees
    GROUP BY job_id
) current_staff ON current_staff.job_id = j.job_id
LEFT JOIN (
    SELECT job_id, count(*) AS assignment_count
    FROM job_history
    GROUP BY job_id
) past_staff ON past_staff.job_id = j.job_id;

COMMENT ON VIEW job_details_view IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:629–631';
COMMENT ON COLUMN job_details_view.job_id IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:720';
COMMENT ON COLUMN job_details_view.job_title IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:775';
COMMENT ON COLUMN job_details_view.current_employees IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:830, export/f101/readable/application/pages/p00008.yaml:90–101';
COMMENT ON COLUMN job_details_view.past_employees IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:877, export/f101/readable/application/pages/p00008.yaml:1118–1129';
COMMENT ON COLUMN job_details_view.min_salary IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:924, export/f101/readable/application/pages/p00009.yaml:452';
COMMENT ON COLUMN job_details_view.avg_salary IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:974, export/f101/readable/application/pages/p00009.yaml:287–294';
COMMENT ON COLUMN job_details_view.max_salary IS 'APEX f101: export/f101/readable/application/pages/p00008.yaml:1024, export/f101/readable/application/pages/p00009.yaml:453';

-- RECONSTRUCTED: export/f101/readable/application/pages/p00004.yaml:93–107
-- ASSUMPTION: A18. P4 owns traversal and sibling ordering.
-- PROPOSED RULE (A18): One row per employee joined to the employee's job by job ID as in P5 -- needs approval
CREATE VIEW emp_hierarchy_view AS
SELECT e.employee_id,
       -- PROPOSED RULE (A18): Build the name as first name, one space, and last name with Oracle null concatenation -- needs approval
       concat(e.first_name, ' ', e.last_name) AS employee_name,
       -- PROPOSED RULE (A18): Pass through manager ID, including NULL for roots -- needs approval
       e.manager_id,
       -- PROPOSED RULE (A18): Use the joined job title for the tree tooltip -- needs approval
       j.job_title
FROM employees e
JOIN jobs j ON j.job_id = e.job_id;

COMMENT ON VIEW emp_hierarchy_view IS 'APEX f101: export/f101/readable/application/pages/p00004.yaml:93–107';
COMMENT ON COLUMN emp_hierarchy_view.employee_id IS 'APEX f101: export/f101/readable/application/pages/p00004.yaml:101, export/f101/readable/application/pages/p00005.yaml:1295';
COMMENT ON COLUMN emp_hierarchy_view.employee_name IS 'APEX f101: export/f101/readable/application/pages/p00004.yaml:99, export/f101/readable/application/pages/p00005.yaml:1291–1294';
COMMENT ON COLUMN emp_hierarchy_view.manager_id IS 'APEX f101: export/f101/readable/application/pages/p00004.yaml:105–106, export/f101/readable/application/pages/p00005.yaml:1296';
COMMENT ON COLUMN emp_hierarchy_view.job_title IS 'APEX f101: export/f101/readable/application/pages/p00004.yaml:102, export/f101/readable/application/pages/p00005.yaml:1297–1302';
