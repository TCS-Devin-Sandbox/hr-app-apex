-- =============================================================================
-- HR application - development seed (Phase 1). Load after schema.sql into a
-- fresh database; it is not meant to be run twice.
--
-- HR rows (regions .. job_history): the standard Oracle HR sample data, taken
-- from the current Oracle db-sample-schemas release (human_resources/
-- hr_populate.sql, schema version 21, MIT licence, Copyright (c) 2023 Oracle),
-- as decided in DISCOVERY.md D2. latitude / longitude are added (D8).
--
-- Identity columns are GENERATED ALWAYS, so explicit ids are inserted with
-- OVERRIDING SYSTEM VALUE and every identity sequence is realigned at the end.
--
-- Users: passwords are stored only as BCrypt hashes. The development
-- passwords are documented in ddl/README.md. Never use them outside a local
-- development database.
-- =============================================================================
BEGIN;

-- regions (5)
INSERT INTO regions (region_id, region_name) VALUES
    (10, 'Europe'),
    (20, 'Americas'),
    (30, 'Asia'),
    (40, 'Oceania'),
    (50, 'Africa');

-- countries (25)
INSERT INTO countries (country_id, country_name, region_id) VALUES
    ('IT', 'Italy', 10),
    ('JP', 'Japan', 30),
    ('US', 'United States of America', 20),
    ('CA', 'Canada', 20),
    ('CN', 'China', 30),
    ('IN', 'India', 30),
    ('AU', 'Australia', 40),
    ('ZW', 'Zimbabwe', 50),
    ('SG', 'Singapore', 30),
    ('GB', 'United Kingdom of Great Britain and Northern Ireland', 10),
    ('FR', 'France', 10),
    ('DE', 'Germany', 10),
    ('ZM', 'Zambia', 50),
    ('EG', 'Egypt', 50),
    ('BR', 'Brazil', 20),
    ('CH', 'Switzerland', 10),
    ('NL', 'Netherlands', 10),
    ('MX', 'Mexico', 20),
    ('KW', 'Kuwait', 30),
    ('IL', 'Israel', 30),
    ('DK', 'Denmark', 10),
    ('ML', 'Malaysia', 30),
    ('NG', 'Nigeria', 50),
    ('AR', 'Argentina', 20),
    ('BE', 'Belgium', 10);

-- locations (23); latitude / longitude are approximate city coordinates (D8)
INSERT INTO locations (location_id, street_address, postal_code, city, state_province, country_id, latitude, longitude) OVERRIDING SYSTEM VALUE VALUES
    (1000, '1297 Via Cola di Rie', '00989', 'Roma', NULL, 'IT', 41.902800, 12.496400),
    (1100, '93091 Calle della Testa', '10934', 'Venice', NULL, 'IT', 45.440800, 12.315500),
    (1200, '2017 Shinjuku-ku', '1689', 'Tokyo', 'Tokyo Prefecture', 'JP', 35.689500, 139.691700),
    (1300, '9450 Kamiya-cho', '6823', 'Hiroshima', NULL, 'JP', 34.385300, 132.455300),
    (1400, '2014 Jabberwocky Rd', '26192', 'Southlake', 'Texas', 'US', 32.941200, -97.134200),
    (1500, '2011 Interiors Blvd', '99236', 'South San Francisco', 'California', 'US', 37.654700, -122.407700),
    (1600, '2007 Zagora St', '50090', 'South Brunswick', 'New Jersey', 'US', 40.384000, -74.532100),
    (1700, '2004 Charade Rd', '98199', 'Seattle', 'Washington', 'US', 47.606200, -122.332100),
    (1800, '147 Spadina Ave', 'M5V 2L7', 'Toronto', 'Ontario', 'CA', 43.653200, -79.383200),
    (1900, '6092 Boxwood St', 'YSW 9T2', 'Whitehorse', 'Yukon', 'CA', 60.721200, -135.056800),
    (2000, '40-5-12 Laogianggen', '190518', 'Beijing', NULL, 'CN', 39.904200, 116.407400),
    (2100, '1298 Vileparle (E)', '490231', 'Bombay', 'Maharashtra', 'IN', 19.076000, 72.877700),
    (2200, '12-98 Victoria Street', '2901', 'Sydney', 'New South Wales', 'AU', -33.868800, 151.209300),
    (2300, '198 Clementi North', '540198', 'Singapore', NULL, 'SG', 1.352100, 103.819800),
    (2400, '8204 Arthur St', NULL, 'London', NULL, 'GB', 51.507400, -0.127800),
    (2500, 'Magdalen Centre, The Oxford Science Park', 'OX9 9ZB', 'Oxford', 'Oxford', 'GB', 51.752000, -1.257700),
    (2600, '9702 Chester Road', '09629850293', 'Stretford', 'Manchester', 'GB', 53.446300, -2.308600),
    (2700, 'Schwanthalerstr. 7031', '80925', 'Munich', 'Bavaria', 'DE', 48.135100, 11.582000),
    (2800, 'Rua Frei Caneca 1360 ', '01307-002', 'Sao Paulo', 'Sao Paulo', 'BR', -23.550500, -46.633300),
    (2900, '20 Rue des Corps-Saints', '1730', 'Geneva', 'Geneve', 'CH', 46.204400, 6.143200),
    (3000, 'Murtenstrasse 921', '3095', 'Bern', 'BE', 'CH', 46.948000, 7.447400),
    (3100, 'Pieter Breughelstraat 837', '3029SK', 'Utrecht', 'Utrecht', 'NL', 52.090700, 5.121400),
    (3200, 'Mariano Escobedo 9991', '11932', 'Mexico City', 'Distrito Federal', 'MX', 19.432600, -99.133200);

-- jobs (19)
INSERT INTO jobs (job_id, job_title, min_salary, max_salary) VALUES
    ('AD_PRES', 'President', 20080, 40000),
    ('AD_VP', 'Administration Vice President', 15000, 30000),
    ('AD_ASST', 'Administration Assistant', 3000, 6000),
    ('FI_MGR', 'Finance Manager', 8200, 16000),
    ('FI_ACCOUNT', 'Accountant', 4200, 9000),
    ('AC_MGR', 'Accounting Manager', 8200, 16000),
    ('AC_ACCOUNT', 'Public Accountant', 4200, 9000),
    ('SA_MAN', 'Sales Manager', 10000, 20080),
    ('SA_REP', 'Sales Representative', 6000, 12008),
    ('PU_MAN', 'Purchasing Manager', 8000, 15000),
    ('PU_CLERK', 'Purchasing Clerk', 2500, 5500),
    ('ST_MAN', 'Stock Manager', 5500, 8500),
    ('ST_CLERK', 'Stock Clerk', 2008, 5000),
    ('SH_CLERK', 'Shipping Clerk', 2500, 5500),
    ('IT_PROG', 'Programmer', 4000, 10000),
    ('MK_MAN', 'Marketing Manager', 9000, 15000),
    ('MK_REP', 'Marketing Representative', 4000, 9000),
    ('HR_REP', 'Human Resources Representative', 4000, 9000),
    ('PR_REP', 'Public Relations Representative', 4500, 10500);

-- departments (27); manager_id is set after employees are loaded (circular FK,
-- the Oracle script disables dept_mgr_fk instead)
INSERT INTO departments (department_id, department_name, manager_id, location_id) OVERRIDING SYSTEM VALUE VALUES
    (10, 'Administration', NULL, 1700),
    (20, 'Marketing', NULL, 1800),
    (30, 'Purchasing', NULL, 1700),
    (40, 'Human Resources', NULL, 2400),
    (50, 'Shipping', NULL, 1500),
    (60, 'IT', NULL, 1400),
    (70, 'Public Relations', NULL, 2700),
    (80, 'Sales', NULL, 2500),
    (90, 'Executive', NULL, 1700),
    (100, 'Finance', NULL, 1700),
    (110, 'Accounting', NULL, 1700),
    (120, 'Treasury', NULL, 1700),
    (130, 'Corporate Tax', NULL, 1700),
    (140, 'Control And Credit', NULL, 1700),
    (150, 'Shareholder Services', NULL, 1700),
    (160, 'Benefits', NULL, 1700),
    (170, 'Manufacturing', NULL, 1700),
    (180, 'Construction', NULL, 1700),
    (190, 'Contracting', NULL, 1700),
    (200, 'Operations', NULL, 1700),
    (210, 'IT Support', NULL, 1700),
    (220, 'NOC', NULL, 1700),
    (230, 'IT Helpdesk', NULL, 1700),
    (240, 'Government Sales', NULL, 1700),
    (250, 'Retail Sales', NULL, 1700),
    (260, 'Recruiting', NULL, 1700),
    (270, 'Payroll', NULL, 1700);

-- employees (107); every manager row precedes its reports
INSERT INTO employees (employee_id, first_name, last_name, email, phone_number, hire_date, job_id, salary, commission_pct, manager_id, department_id) OVERRIDING SYSTEM VALUE VALUES
    (100, 'Steven', 'King', 'SKING', '1.515.555.0100', DATE '2013-06-17', 'AD_PRES', 24000, NULL, NULL, 90),
    (101, 'Neena', 'Yang', 'NYANG', '1.515.555.0101', DATE '2015-09-21', 'AD_VP', 17000, NULL, 100, 90),
    (102, 'Lex', 'Garcia', 'LGARCIA', '1.515.555.0102', DATE '2011-01-13', 'AD_VP', 17000, NULL, 100, 90),
    (103, 'Alexander', 'James', 'AJAMES', '1.590.555.0103', DATE '2016-01-03', 'IT_PROG', 9000, NULL, 102, 60),
    (104, 'Bruce', 'Miller', 'BMILLER', '1.590.555.0104', DATE '2017-05-21', 'IT_PROG', 6000, NULL, 103, 60),
    (105, 'David', 'Williams', 'DWILLIAMS', '1.590.555.0105', DATE '2015-06-25', 'IT_PROG', 4800, NULL, 103, 60),
    (106, 'Valli', 'Jackson', 'VJACKSON', '1.590.555.0106', DATE '2016-02-05', 'IT_PROG', 4800, NULL, 103, 60),
    (107, 'Diana', 'Nguyen', 'DNGUYEN', '1.590.555.0107', DATE '2017-02-07', 'IT_PROG', 4200, NULL, 103, 60),
    (108, 'Nancy', 'Gruenberg', 'NGRUENBE', '1.515.555.0108', DATE '2012-08-17', 'FI_MGR', 12008, NULL, 101, 100),
    (109, 'Daniel', 'Faviet', 'DFAVIET', '1.515.555.0109', DATE '2012-08-16', 'FI_ACCOUNT', 9000, NULL, 108, 100),
    (110, 'John', 'Chen', 'JCHEN', '1.515.555.0110', DATE '2015-09-28', 'FI_ACCOUNT', 8200, NULL, 108, 100),
    (111, 'Ismael', 'Sciarra', 'ISCIARRA', '1.515.555.0111', DATE '2015-09-30', 'FI_ACCOUNT', 7700, NULL, 108, 100),
    (112, 'Jose Manuel', 'Urman', 'JMURMAN', '1.515.555.0112', DATE '2016-03-07', 'FI_ACCOUNT', 7800, NULL, 108, 100),
    (113, 'Luis', 'Popp', 'LPOPP', '1.515.555.0113', DATE '2017-12-07', 'FI_ACCOUNT', 6900, NULL, 108, 100),
    (114, 'Den', 'Li', 'DLI', '1.515.555.0114', DATE '2012-12-07', 'PU_MAN', 11000, NULL, 100, 30),
    (115, 'Alexander', 'Khoo', 'AKHOO', '1.515.555.0115', DATE '2013-05-18', 'PU_CLERK', 3100, NULL, 114, 30),
    (116, 'Shelli', 'Baida', 'SBAIDA', '1.515.555.0116', DATE '2015-12-24', 'PU_CLERK', 2900, NULL, 114, 30),
    (117, 'Sigal', 'Tobias', 'STOBIAS', '1.515.555.0117', DATE '2015-07-24', 'PU_CLERK', 2800, NULL, 114, 30),
    (118, 'Guy', 'Himuro', 'GHIMURO', '1.515.555.0118', DATE '2016-11-15', 'PU_CLERK', 2600, NULL, 114, 30),
    (119, 'Karen', 'Colmenares', 'KCOLMENA', '1.515.555.0119', DATE '2017-08-10', 'PU_CLERK', 2500, NULL, 114, 30),
    (120, 'Matthew', 'Weiss', 'MWEISS', '1.650.555.0120', DATE '2014-07-18', 'ST_MAN', 8000, NULL, 100, 50),
    (121, 'Adam', 'Fripp', 'AFRIPP', '1.650.555.0121', DATE '2015-04-10', 'ST_MAN', 8200, NULL, 100, 50),
    (122, 'Payam', 'Kaufling', 'PKAUFLIN', '1.650.555.0122', DATE '2013-05-01', 'ST_MAN', 7900, NULL, 100, 50),
    (123, 'Shanta', 'Vollman', 'SVOLLMAN', '1.650.555.0123', DATE '2015-10-10', 'ST_MAN', 6500, NULL, 100, 50),
    (124, 'Kevin', 'Mourgos', 'KMOURGOS', '1.650.555.0124', DATE '2017-11-16', 'ST_MAN', 5800, NULL, 100, 50),
    (125, 'Julia', 'Nayer', 'JNAYER', '1.650.555.0125', DATE '2015-07-16', 'ST_CLERK', 3200, NULL, 120, 50),
    (126, 'Irene', 'Mikkilineni', 'IMIKKILI', '1.650.555.0126', DATE '2016-09-28', 'ST_CLERK', 2700, NULL, 120, 50),
    (127, 'James', 'Landry', 'JLANDRY', '1.650.555.0127', DATE '2017-01-14', 'ST_CLERK', 2400, NULL, 120, 50),
    (128, 'Steven', 'Markle', 'SMARKLE', '1.650.555.0128', DATE '2018-03-08', 'ST_CLERK', 2200, NULL, 120, 50),
    (129, 'Laura', 'Bissot', 'LBISSOT', '1.650.555.0129', DATE '2015-08-20', 'ST_CLERK', 3300, NULL, 121, 50),
    (130, 'Mozhe', 'Atkinson', 'MATKINSO', '1.650.555.0130', DATE '2015-10-30', 'ST_CLERK', 2800, NULL, 121, 50),
    (131, 'James', 'Marlow', 'JAMRLOW', '1.650.555.0131', DATE '2015-02-16', 'ST_CLERK', 2500, NULL, 121, 50),
    (132, 'TJ', 'Olson', 'TJOLSON', '1.650.555.0132', DATE '2017-04-10', 'ST_CLERK', 2100, NULL, 121, 50),
    (133, 'Jason', 'Mallin', 'JMALLIN', '1.650.555.0133', DATE '2014-06-14', 'ST_CLERK', 3300, NULL, 122, 50),
    (134, 'Michael', 'Rogers', 'MROGERS', '1.650.555.0134', DATE '2016-08-26', 'ST_CLERK', 2900, NULL, 122, 50),
    (135, 'Ki', 'Gee', 'KGEE', '1.650.555.0135', DATE '2017-12-12', 'ST_CLERK', 2400, NULL, 122, 50),
    (136, 'Hazel', 'Philtanker', 'HPHILTAN', '1.650.555.0136', DATE '2018-02-06', 'ST_CLERK', 2200, NULL, 122, 50),
    (137, 'Renske', 'Ladwig', 'RLADWIG', '1.650.555.0137', DATE '2013-07-14', 'ST_CLERK', 3600, NULL, 123, 50),
    (138, 'Stephen', 'Stiles', 'SSTILES', '1.650.555.0138', DATE '2015-10-26', 'ST_CLERK', 3200, NULL, 123, 50),
    (139, 'John', 'Seo', 'JSEO', '1.650.555.0139', DATE '2016-02-12', 'ST_CLERK', 2700, NULL, 123, 50),
    (140, 'Joshua', 'Patel', 'JPATEL', '1.650.555.0140', DATE '2016-04-06', 'ST_CLERK', 2500, NULL, 123, 50),
    (141, 'Trenna', 'Rajs', 'TRAJS', '1.650.555.0141', DATE '2013-10-17', 'ST_CLERK', 3500, NULL, 124, 50),
    (142, 'Curtis', 'Davies', 'CDAVIES', '1.650.555.0142', DATE '2015-01-29', 'ST_CLERK', 3100, NULL, 124, 50),
    (143, 'Randall', 'Matos', 'RMATOS', '1.650.555.0143', DATE '2016-03-15', 'ST_CLERK', 2600, NULL, 124, 50),
    (144, 'Peter', 'Vargas', 'PVARGAS', '1.650.555.0144', DATE '2016-07-09', 'ST_CLERK', 2500, NULL, 124, 50),
    (145, 'John', 'Singh', 'JSINGH', '44.1632.960000', DATE '2014-10-01', 'SA_MAN', 14000, .4, 100, 80),
    (146, 'Karen', 'Partners', 'KPARTNER', '44.1632.960001', DATE '2015-01-05', 'SA_MAN', 13500, .3, 100, 80),
    (147, 'Alberto', 'Errazuriz', 'AERRAZUR', '44.1632.960002', DATE '2015-03-10', 'SA_MAN', 12000, .3, 100, 80),
    (148, 'Gerald', 'Cambrault', 'GCAMBRAU', '44.1632.960003', DATE '2017-10-15', 'SA_MAN', 11000, .3, 100, 80),
    (149, 'Eleni', 'Zlotkey', 'EZLOTKEY', '44.1632.960004', DATE '2018-01-29', 'SA_MAN', 10500, .2, 100, 80),
    (150, 'Sean', 'Tucker', 'STUCKER', '44.1632.960005', DATE '2015-01-30', 'SA_REP', 10000, .3, 145, 80),
    (151, 'David', 'Bernstein', 'DBERNSTE', '44.1632.960006', DATE '2015-03-24', 'SA_REP', 9500, .25, 145, 80),
    (152, 'Peter', 'Hall', 'PHALL', '44.1632.960007', DATE '2015-08-20', 'SA_REP', 9000, .25, 145, 80),
    (153, 'Christopher', 'Olsen', 'COLSEN', '44.1632.960008', DATE '2016-03-30', 'SA_REP', 8000, .2, 145, 80),
    (154, 'Nanette', 'Cambrault', 'NCAMBRAU', '44.1632.960009', DATE '2016-12-09', 'SA_REP', 7500, .2, 145, 80),
    (155, 'Oliver', 'Tuvault', 'OTUVAULT', '44.1632.960010', DATE '2017-11-23', 'SA_REP', 7000, .15, 145, 80),
    (156, 'Janette', 'King', 'JKING', '44.1632.960011', DATE '2014-01-30', 'SA_REP', 10000, .35, 146, 80),
    (157, 'Patrick', 'Sully', 'PSULLY', '44.1632.960012', DATE '2014-03-04', 'SA_REP', 9500, .35, 146, 80),
    (158, 'Allan', 'McEwen', 'AMCEWEN', '44.1632.960013', DATE '2014-08-01', 'SA_REP', 9000, .35, 146, 80),
    (159, 'Lindsey', 'Smith', 'LSMITH', '44.1632.960014', DATE '2015-03-10', 'SA_REP', 8000, .3, 146, 80),
    (160, 'Louise', 'Doran', 'LDORAN', '44.1632.960015', DATE '2015-12-15', 'SA_REP', 7500, .3, 146, 80),
    (161, 'Sarath', 'Sewall', 'SSEWALL', '44.1632.960016', DATE '2016-11-03', 'SA_REP', 7000, .25, 146, 80),
    (162, 'Clara', 'Vishney', 'CVISHNEY', '44.1632.960017', DATE '2015-11-11', 'SA_REP', 10500, .25, 147, 80),
    (163, 'Danielle', 'Greene', 'DGREENE', '44.1632.960018', DATE '2017-03-19', 'SA_REP', 9500, .15, 147, 80),
    (164, 'Mattea', 'Marvins', 'MMARVINS', '44.1632.960019', DATE '2018-01-24', 'SA_REP', 7200, .10, 147, 80),
    (165, 'David', 'Lee', 'DLEE', '44.1632.960020', DATE '2018-02-23', 'SA_REP', 6800, .1, 147, 80),
    (166, 'Sundar', 'Ande', 'SANDE', '44.1632.960021', DATE '2018-03-24', 'SA_REP', 6400, .10, 147, 80),
    (167, 'Amit', 'Banda', 'ABANDA', '44.1632.960022', DATE '2018-04-21', 'SA_REP', 6200, .10, 147, 80),
    (168, 'Lisa', 'Ozer', 'LOZER', '44.1632.960023', DATE '2015-03-11', 'SA_REP', 11500, .25, 148, 80),
    (169, 'Harrison', 'Bloom', 'HBLOOM', '44.1632.960024', DATE '2016-03-23', 'SA_REP', 10000, .20, 148, 80),
    (170, 'Tayler', 'Fox', 'TFOX', '44.1632.960025', DATE '2016-01-24', 'SA_REP', 9600, .20, 148, 80),
    (171, 'William', 'Smith', 'WSMITH', '44.1632.960026', DATE '2017-02-23', 'SA_REP', 7400, .15, 148, 80),
    (172, 'Elizabeth', 'Bates', 'EBATES', '44.1632.960027', DATE '2017-03-24', 'SA_REP', 7300, .15, 148, 80),
    (173, 'Sundita', 'Kumar', 'SKUMAR', '44.1632.960028', DATE '2018-04-21', 'SA_REP', 6100, .10, 148, 80),
    (174, 'Ellen', 'Abel', 'EABEL', '44.1632.960029', DATE '2014-05-11', 'SA_REP', 11000, .30, 149, 80),
    (175, 'Alyssa', 'Hutton', 'AHUTTON', '44.1632.960030', DATE '2015-03-19', 'SA_REP', 8800, .25, 149, 80),
    (176, 'Jonathon', 'Taylor', 'JTAYLOR', '44.1632.960031', DATE '2016-03-24', 'SA_REP', 8600, .20, 149, 80),
    (177, 'Jack', 'Livingston', 'JLIVINGS', '44.1632.960032', DATE '2016-04-23', 'SA_REP', 8400, .20, 149, 80),
    (178, 'Kimberely', 'Grant', 'KGRANT', '44.1632.960033', DATE '2017-05-24', 'SA_REP', 7000, .15, 149, NULL),
    (179, 'Charles', 'Johnson', 'CJOHNSON', '44.1632.960034', DATE '2018-01-04', 'SA_REP', 6200, .10, 149, 80),
    (180, 'Winston', 'Taylor', 'WTAYLOR', '1.650.555.0145', DATE '2016-01-24', 'SH_CLERK', 3200, NULL, 120, 50),
    (181, 'Jean', 'Fleaur', 'JFLEAUR', '1.650.555.0146', DATE '2016-02-23', 'SH_CLERK', 3100, NULL, 120, 50),
    (182, 'Martha', 'Sullivan', 'MSULLIVA', '1.650.555.0147', DATE '2017-06-21', 'SH_CLERK', 2500, NULL, 120, 50),
    (183, 'Girard', 'Geoni', 'GGEONI', '1.650.555.0148', DATE '2018-02-03', 'SH_CLERK', 2800, NULL, 120, 50),
    (184, 'Nandita', 'Sarchand', 'NSARCHAN', '1.650.555.0149', DATE '2014-01-27', 'SH_CLERK', 4200, NULL, 121, 50),
    (185, 'Alexis', 'Bull', 'ABULL', '1.650.555.0150', DATE '2015-02-20', 'SH_CLERK', 4100, NULL, 121, 50),
    (186, 'Julia', 'Dellinger', 'JDELLING', '1.650.555.0151', DATE '2016-06-24', 'SH_CLERK', 3400, NULL, 121, 50),
    (187, 'Anthony', 'Cabrio', 'ACABRIO', '1.650.555.0152', DATE '2017-02-07', 'SH_CLERK', 3000, NULL, 121, 50),
    (188, 'Kelly', 'Chung', 'KCHUNG', '1.650.555.0153', DATE '2015-06-14', 'SH_CLERK', 3800, NULL, 122, 50),
    (189, 'Jennifer', 'Dilly', 'JDILLY', '1.650.555.0154', DATE '2015-08-13', 'SH_CLERK', 3600, NULL, 122, 50),
    (190, 'Timothy', 'Venzl', 'TVENZL', '1.650.555.0155', DATE '2016-07-11', 'SH_CLERK', 2900, NULL, 122, 50),
    (191, 'Randall', 'Perkins', 'RPERKINS', '1.650.555.0156', DATE '2017-12-19', 'SH_CLERK', 2500, NULL, 122, 50),
    (192, 'Sarah', 'Bell', 'SBELL', '1.650.555.0157', DATE '2014-02-04', 'SH_CLERK', 4000, NULL, 123, 50),
    (193, 'Britney', 'Everett', 'BEVERETT', '1.650.555.0158', DATE '2015-03-03', 'SH_CLERK', 3900, NULL, 123, 50),
    (194, 'Samuel', 'McLeod', 'SMCLEOD', '1.650.555.0159', DATE '2016-07-01', 'SH_CLERK', 3200, NULL, 123, 50),
    (195, 'Vance', 'Jones', 'VJONES', '1.650.555.0160', DATE '2017-03-17', 'SH_CLERK', 2800, NULL, 123, 50),
    (196, 'Alana', 'Walsh', 'AWALSH', '1.650.555.0161', DATE '2016-04-24', 'SH_CLERK', 3100, NULL, 124, 50),
    (197, 'Kevin', 'Feeney', 'KFEENEY', '1.650.555.0162', DATE '2016-05-23', 'SH_CLERK', 3000, NULL, 124, 50),
    (198, 'Donald', 'OConnell', 'DOCONNEL', '1.650.555.0163', DATE '2017-06-21', 'SH_CLERK', 2600, NULL, 124, 50),
    (199, 'Douglas', 'Grant', 'DGRANT', '1.650.555.0164', DATE '2018-01-13', 'SH_CLERK', 2600, NULL, 124, 50),
    (200, 'Jennifer', 'Whalen', 'JWHALEN', '1.515.555.0165', DATE '2013-09-17', 'AD_ASST', 4400, NULL, 101, 10),
    (201, 'Michael', 'Martinez', 'MMARTINE', '1.515.555.0166', DATE '2014-02-17', 'MK_MAN', 13000, NULL, 100, 20),
    (202, 'Pat', 'Davis', 'PDAVIS', '1.603.555.0167', DATE '2015-08-17', 'MK_REP', 6000, NULL, 201, 20),
    (203, 'Susan', 'Jacobs', 'SJACOBS', '1.515.555.0168', DATE '2012-06-07', 'HR_REP', 6500, NULL, 101, 40),
    (204, 'Hermann', 'Brown', 'HBROWN', '1.515.555.0169', DATE '2012-06-07', 'PR_REP', 10000, NULL, 101, 70),
    (205, 'Shelley', 'Higgins', 'SHIGGINS', '1.515.555.0170', DATE '2012-06-07', 'AC_MGR', 12008, NULL, 101, 110),
    (206, 'William', 'Gietz', 'WGIETZ', '1.515.555.0171', DATE '2012-06-07', 'AC_ACCOUNT', 8300, NULL, 205, 110);

-- department managers
UPDATE departments d SET manager_id = v.manager_id
  FROM (VALUES
    (10, 200),
    (20, 201),
    (30, 114),
    (40, 203),
    (50, 121),
    (60, 103),
    (70, 204),
    (80, 145),
    (90, 100),
    (100, 108),
    (110, 205)
  ) AS v (department_id, manager_id)
 WHERE d.department_id = v.department_id;

-- job_history (10)
INSERT INTO job_history (employee_id, start_date, end_date, job_id, department_id) VALUES
    (102, DATE '2011-01-13', DATE '2016-07-24', 'IT_PROG', 60),
    (101, DATE '2007-09-21', DATE '2011-10-27', 'AC_ACCOUNT', 110),
    (101, DATE '2011-10-28', DATE '2015-03-15', 'AC_MGR', 110),
    (201, DATE '2014-02-17', DATE '2017-12-19', 'MK_REP', 20),
    (114, DATE '2016-03-24', DATE '2017-12-31', 'ST_CLERK', 50),
    (122, DATE '2017-01-01', DATE '2017-12-31', 'ST_CLERK', 50),
    (200, DATE '2005-09-17', DATE '2011-06-17', 'AD_ASST', 90),
    (176, DATE '2016-03-24', DATE '2016-12-31', 'SA_REP', 80),
    (176, DATE '2017-01-01', DATE '2017-12-31', 'SA_MAN', 80),
    (200, DATE '2012-07-01', DATE '2016-12-31', 'AC_ACCOUNT', 90);

-- ---------------------------------------------------------------------------
-- Application users, one per role plus the second legacy approver
-- (DISCOVERY 5.2 / 12.3). User names are stored upper case.
-- ---------------------------------------------------------------------------
INSERT INTO app_users (user_id, username, password_hash, role, enabled) OVERRIDING SYSTEM VALUE VALUES
    (1, 'HR_ADMIN', '$2a$10$VZPR3qn3GiC15ahLEzjM2.D/BMOHKKmbbFMM3XmpaclEPc1ZUCkf.', 'ADMIN',    true),
    (2, 'ALICE',    '$2a$10$jMQcL04/v4Pkt2VvIIuC.em/llUmoigQIUrTmQW5ifuDQ2zcGbnHK', 'MANAGER',  true),
    (3, 'HR_DEV',   '$2a$10$VKOiDev/Y5TBGL0EKYqhdetOjLWjhQTPhAw5.rF3Is2cKqLioti5S', 'MANAGER',  true),
    (4, 'EMPLOYEE', '$2a$10$lmZDwPRJp9j6fTD7kZ.zE.8X9R4asiAoD2xwNk94RGR8W63a0TudW', 'EMPLOYEE', true);

-- ---------------------------------------------------------------------------
-- Request status transitions = state diagram of DISCOVERY 4.2 (f101 workflow
-- version 1.3). from_status NULL = new request.
-- ---------------------------------------------------------------------------
INSERT INTO request_status_transitions (from_status, to_status, trigger_type, activity_static_id, condition_text) VALUES
    (NULL,           'Draft',        'USER',     NULL,                   'page 16 "Save Only" on a new request'),
    ('Draft',        'Draft',        'USER',     NULL,                   'page 16 "Save Only" on a Draft request'),
    (NULL,           'Submitted',    'WORKFLOW', 'request_submitted',    'page 16 "Submit Request" on a new request starts the workflow'),
    ('Draft',        'Submitted',    'WORKFLOW', 'request_submitted',    'page 16 "Submit Request" on a Draft request starts the workflow'),
    ('Submitted',    'Approved',     'WORKFLOW', 'request_approved',     'automatic: end_date - start_date + 1 <= 1 (also when end_date < start_date)'),
    ('Submitted',    'Under Review', 'WORKFLOW', 'request_under_reivew', 'end_date - start_date + 1 > 1; creates the "Request Approval" task'),
    ('Under Review', 'Approved',     'TASK',     'request_approved',     'task outcome = APPROVED'),
    ('Under Review', 'Rejected',     'TASK',     'request_rejected',     'task outcome <> APPROVED');

-- ---------------------------------------------------------------------------
-- Requests in every stored status. Dates are relative to the load date so the
-- calendar (page 17) always has something to show.
--   1 Draft                       never submitted, no workflow
--   2 Approved (automatic)        1 day, no task (legacy quirk 1)
--   3 Under Review                task unassigned
--   4 Approved                    task approved by ALICE
--   5 Rejected                    task rejected by HR_ADMIN
--   6 Under Review                task claimed by HR_DEV
-- ---------------------------------------------------------------------------
INSERT INTO requests (request_id, employee_id, start_date, end_date, reason, status, created, updated) OVERRIDING SYSTEM VALUE VALUES
    (1, 103, current_date + 14,  current_date + 18,  'Vacation',            'Draft',        now() - interval '2 days',  now() - interval '2 days'),
    (2, 104, current_date - 10,  current_date - 10,  'Medical Appointment', 'Approved',     now() - interval '15 days', now() - interval '15 days'),
    (3, 107, current_date + 7,   current_date + 11,  'Vacation',            'Under Review', now() - interval '1 day',   now() - interval '1 day'),
    (4, 110, current_date - 20,  current_date - 17,  'Sick Leave',          'Approved',     now() - interval '22 days', now() - interval '21 days'),
    (5, 120, current_date + 30,  current_date + 120, 'Maternity Leave',     'Rejected',     now() - interval '6 days',  now() - interval '5 days'),
    (6, 145, current_date + 21,  current_date + 25,  'Vacation',            'Under Review', now() - interval '3 days',  now() - interval '3 days');

-- ---------------------------------------------------------------------------
-- Workflow instances for the submitted requests (2..6). The title is the
-- legacy REQUEST_SUBJECT: '[' || request_id || '] ' || reason ||
-- ' requested by ' || first_name || ' ' || last_name.
-- ---------------------------------------------------------------------------
INSERT INTO workflow_instances (workflow_id, workflow_def_name, workflow_version, title, initiator, state, request_id, created_on, last_updated_on) OVERRIDING SYSTEM VALUE
SELECT v.workflow_id, 'Request Workflow', '1.3',
       '[' || r.request_id || '] ' || r.reason || ' requested by ' || e.first_name || ' ' || e.last_name,
       v.initiator, v.state, r.request_id, r.created, r.updated
  FROM (VALUES (1, 2, 'EMPLOYEE', 'COMPLETED'),
               (2, 3, 'EMPLOYEE', 'ACTIVE'),
               (3, 4, 'EMPLOYEE', 'COMPLETED'),
               (4, 5, 'HR_DEV',   'COMPLETED'),
               (5, 6, 'ALICE',    'ACTIVE')) AS v (workflow_id, request_id, initiator, state)
  JOIN requests  r ON r.request_id  = v.request_id
  JOIN employees e ON e.employee_id = r.employee_id;

INSERT INTO workflow_variables (workflow_id, static_id, label, variable_type, data_type, value)
SELECT w.workflow_id, 'REQUEST_SUBJECT', 'Request Subject', 'PARAMETER', 'VARCHAR2', w.title FROM workflow_instances w
UNION ALL
SELECT w.workflow_id, 'REQUEST_ID', 'Request Id', 'PARAMETER', 'NUMBER', w.request_id::varchar FROM workflow_instances w
UNION ALL
SELECT w.workflow_id, 'TASK_OUTCOME', 'Task Outcome', 'VARIABLE', 'VARCHAR2',
       CASE w.workflow_id WHEN 3 THEN 'APPROVED' WHEN 4 THEN 'REJECTED' END
  FROM workflow_instances w
 ORDER BY 1, 2;

-- Activities actually executed by each instance (activity list of DISCOVERY 4.3;
-- the static id typo request_under_reivew is the legacy one).
INSERT INTO workflow_activities (workflow_id, static_id, name, type, state, start_time, end_time)
SELECT w.workflow_id, a.static_id, a.name, a.type,
       CASE WHEN a.static_id = 'manual_approval' AND w.state = 'ACTIVE' THEN 'WAITING' ELSE 'COMPLETED' END,
       CASE WHEN a.seq <= 50 THEN w.created_on ELSE w.last_updated_on END,
       CASE WHEN a.static_id = 'manual_approval' AND w.state = 'ACTIVE' THEN NULL
            WHEN a.seq < 50 THEN w.created_on ELSE w.last_updated_on END
  FROM workflow_instances w
  JOIN (VALUES (10, 'start',                'Start',                'Workflow Start'),
               (20, 'request_submitted',    'Request Submitted',    'Execute Code'),
               (30, 'more_than_one_day',    'More than 1 day ?',    'Switch'),
               (40, 'request_under_reivew', 'Request Under Review', 'Execute Code'),
               (50, 'manual_approval',      'Manual Approval',      'Human Task - Create'),
               (60, 'approved',             'Approved ?',           'Switch'),
               (70, 'request_approved',     'Request Approved',     'Execute Code'),
               (80, 'request_rejected',     'Request Rejected',     'Execute Code'),
               (90, 'end',                  'End',                  'Workflow End')) AS a (seq, static_id, name, type)
    ON CASE w.workflow_id
           WHEN 1 THEN a.seq IN (10, 20, 30, 70, 90)                 -- automatic approval
           WHEN 3 THEN a.seq IN (10, 20, 30, 40, 50, 60, 70, 90)     -- approved by task
           WHEN 4 THEN a.seq IN (10, 20, 30, 40, 50, 60, 80, 90)     -- rejected by task
           ELSE        a.seq IN (10, 20, 30, 40, 50)                 -- waiting for the task
       END
 ORDER BY w.workflow_id, a.seq;

INSERT INTO workflow_audit (workflow_id, activity_id, action, display_msg, created_by, created_on)
SELECT w.workflow_id, NULL, 'CREATE', 'Workflow "' || w.title || '" started', w.initiator, w.created_on
  FROM workflow_instances w
UNION ALL
SELECT a.workflow_id, a.activity_id, 'COMPLETE_ACTIVITY', 'Activity "' || a.name || '" completed', w.initiator, a.end_time
  FROM workflow_activities a JOIN workflow_instances w ON w.workflow_id = a.workflow_id
 WHERE a.state = 'COMPLETED'
UNION ALL
SELECT a.workflow_id, a.activity_id, 'WAIT_ACTIVITY', 'Activity "' || a.name || '" is waiting for the task', w.initiator, a.start_time
  FROM workflow_activities a JOIN workflow_instances w ON w.workflow_id = a.workflow_id
 WHERE a.state = 'WAITING'
UNION ALL
SELECT w.workflow_id, NULL, 'COMPLETE', 'Workflow completed', w.initiator, w.last_updated_on
  FROM workflow_instances w
 WHERE w.state = 'COMPLETED'
 ORDER BY 1, 6, 2 NULLS FIRST;

-- ---------------------------------------------------------------------------
-- Approval tasks (one per instance that reached "Manual Approval")
-- ---------------------------------------------------------------------------
INSERT INTO tasks (task_id, workflow_id, activity_id, task_def_name, task_type, subject, request_id, initiator, actual_owner, priority, state, outcome, created_on, last_updated_on) OVERRIDING SYSTEM VALUE
SELECT v.task_id, w.workflow_id, a.activity_id, 'Request Approval', 'APPROVAL', w.title, w.request_id,
       w.initiator, v.actual_owner, 3, v.state, v.outcome, w.created_on, w.last_updated_on
  FROM (VALUES (1, 2, NULL,       'UNASSIGNED', NULL),
               (2, 3, 'ALICE',    'COMPLETED',  'APPROVED'),
               (3, 4, 'HR_ADMIN', 'COMPLETED',  'REJECTED'),
               (4, 5, 'HR_DEV',   'ASSIGNED',   NULL)) AS v (task_id, workflow_id, actual_owner, state, outcome)
  JOIN workflow_instances  w ON w.workflow_id = v.workflow_id
  JOIN workflow_activities a ON a.workflow_id = w.workflow_id AND a.static_id = 'manual_approval';

-- Task parameters; the dates are text in ISO format (W15)
INSERT INTO task_parameters (task_id, param_static_id, param_label, param_value, is_visible, is_updatable)
SELECT t.task_id, p.param_static_id, p.param_label,
       CASE p.param_static_id
           WHEN 'EMPLOYEE'   THEN e.first_name || ' ' || e.last_name
           WHEN 'REASON'     THEN r.reason
           WHEN 'START_DATE' THEN to_char(r.start_date, 'YYYY-MM-DD')
           WHEN 'END_DATE'   THEN to_char(r.end_date,   'YYYY-MM-DD')
       END, true, false
  FROM tasks t
  JOIN requests  r ON r.request_id  = t.request_id
  JOIN employees e ON e.employee_id = r.employee_id
 CROSS JOIN (VALUES ('EMPLOYEE', 'Employee'), ('REASON', 'Reason'),
                    ('START_DATE', 'Start Date'), ('END_DATE', 'End Date')) AS p (param_static_id, param_label);

INSERT INTO task_history (task_id, event_type, display_msg, event_creator, event_timestamp)
SELECT t.task_id, 'CREATE', 'Task created', t.initiator, t.created_on FROM tasks t
UNION ALL
SELECT t.task_id, 'CLAIM', 'Task claimed by ' || t.actual_owner, t.actual_owner,
       CASE WHEN t.state = 'COMPLETED' THEN t.last_updated_on ELSE t.created_on + interval '1 hour' END
  FROM tasks t WHERE t.actual_owner IS NOT NULL
UNION ALL
SELECT t.task_id, CASE t.outcome WHEN 'APPROVED' THEN 'APPROVE' ELSE 'REJECT' END,
       'Task ' || lower(t.outcome) || ' by ' || t.actual_owner, t.actual_owner, t.last_updated_on
  FROM tasks t WHERE t.state = 'COMPLETED'
 ORDER BY 1, 5, 2 DESC;

INSERT INTO task_comments (task_id, text, created_by, created_on)
SELECT t.task_id, v.text, v.created_by, t.last_updated_on
  FROM (VALUES (2, 'Covered by the team, approved.',                          'ALICE'),
               (3, 'Please contact HR to plan this leave before resubmitting.', 'HR_ADMIN'),
               (4, 'Checking the release calendar first.',                     'HR_DEV')) AS v (task_id, text, created_by)
  JOIN tasks t ON t.task_id = v.task_id;

-- ---------------------------------------------------------------------------
-- Realign every identity sequence with the rows loaded above, so that the
-- next plain INSERT (without id) gets max(id) + increment. Sequences of empty
-- tables are left at their start value.
-- ---------------------------------------------------------------------------
DO $$
DECLARE
    c      record;
    max_id bigint;
BEGIN
    FOR c IN
        SELECT a.attrelid::regclass AS tab, a.attname AS col,
               pg_get_serial_sequence(a.attrelid::regclass::text, a.attname) AS seq
          FROM pg_attribute a
          JOIN pg_class     t ON t.oid = a.attrelid
         WHERE a.attidentity <> '' AND NOT a.attisdropped
           AND t.relnamespace = current_schema()::regnamespace
    LOOP
        EXECUTE format('SELECT max(%I) FROM %s', c.col, c.tab) INTO max_id;
        IF max_id IS NOT NULL THEN
            PERFORM setval(c.seq, max_id, true);
        END IF;
    END LOOP;
END
$$;

COMMIT;
