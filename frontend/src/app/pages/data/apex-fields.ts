import { Column, Field } from '../../shared/models';

export const employeeFields: readonly Field[] = [
  // APEX: f101 P3 P3_EMPLOYEE_ID, export/f101/readable/application/pages/p00003.yaml:132.
  {key: "employeeId", label: "Employee Id", kind: "display", existingOnly: true},
  // APEX: f101 P3 P3_FIRST_NAME, export/f101/readable/application/pages/p00003.yaml:184.
  {key: "firstName", label: "First Name", kind: "text", required: true, max: 20},
  // APEX: f101 P3 P3_LAST_NAME, export/f101/readable/application/pages/p00003.yaml:244.
  {key: "lastName", label: "Last Name", kind: "text", required: true, max: 25},
  // APEX: f101 P3 P3_DEPARTMENT_ID, export/f101/readable/application/pages/p00003.yaml:729.
  {key: "departmentId", label: "Department", kind: "select", required: true, lov: "departments", numberValue: true},
  // APEX: f101 P3 P3_JOB_ID, export/f101/readable/application/pages/p00003.yaml:486.
  {key: "jobId", label: "Job", kind: "select", required: true, lov: "jobs"},
  // APEX: f101 P3 P3_HIRE_DATE, export/f101/readable/application/pages/p00003.yaml:424.
  {key: "hireDate", label: "Hire Date", kind: "date", required: true, max: 255, format: "YYYY-MM-DD"},
  // APEX: f101 P3 P3_SALARY, export/f101/readable/application/pages/p00003.yaml:550.
  {key: "salary", label: "Salary", kind: "number", required: true, max: 255, format: "FML999G999G999G999G990D00"},
  // APEX: f101 P3 P3_COMMISSION_PCT, export/f101/readable/application/pages/p00003.yaml:608.
  {key: "commissionPct", label: "Commission %", kind: "number", max: 255},
  // APEX: f101 P3 P3_EMAIL, export/f101/readable/application/pages/p00003.yaml:304.
  {key: "email", label: "Email", kind: "text", required: true, max: 25},
  // APEX: f101 P3 P3_PHONE_NUMBER, export/f101/readable/application/pages/p00003.yaml:364.
  {key: "phoneNumber", label: "Phone Number", kind: "text", max: 20},
  // APEX: f101 P3 P3_MANAGER_ID, export/f101/readable/application/pages/p00003.yaml:665.
  {key: "managerId", label: "Manager", kind: "select", lov: "managers", numberValue: true},
];

export const departmentFields: readonly Field[] = [
  // APEX: f101 P13 P13_DEPARTMENT_ID, export/f101/readable/application/pages/p00013.yaml:132.
  {key: "departmentId", label: "Department ID", kind: "display", existingOnly: true},
  // APEX: f101 P13 P13_DEPARTMENT_NAME, export/f101/readable/application/pages/p00013.yaml:184.
  {key: "departmentName", label: "Department Name", kind: "text", required: true, max: 30},
  // APEX: f101 P13 P13_MANAGER_ID, export/f101/readable/application/pages/p00013.yaml:244.
  {key: "managerId", label: "Manager", kind: "select", lov: "managers", numberValue: true},
  // APEX: f101 P13 P13_LOCATION_ID, export/f101/readable/application/pages/p00013.yaml:308.
  {key: "locationId", label: "Location", kind: "select", lov: "locations", numberValue: true},
];

export const locationFields: readonly Field[] = [
  // APEX: f101 P14 P14_LOCATION_ID, export/f101/readable/application/pages/p00014.yaml:132.
  {key: "locationId", label: "Location ID", kind: "display", existingOnly: true},
  // APEX: f101 P14 P14_STREET_ADDRESS, export/f101/readable/application/pages/p00014.yaml:184.
  {key: "streetAddress", label: "Street Address", kind: "text", max: 40},
  // APEX: f101 P14 P14_CITY, export/f101/readable/application/pages/p00014.yaml:304.
  {key: "city", label: "City", kind: "text", required: true, max: 30},
  // APEX: f101 P14 P14_POSTAL_CODE, export/f101/readable/application/pages/p00014.yaml:244.
  {key: "postalCode", label: "Postal Code", kind: "text", max: 12},
  // APEX: f101 P14 P14_COUNTRY_ID, export/f101/readable/application/pages/p00014.yaml:424.
  {key: "countryId", label: "Country", kind: "select", lov: "countries"},
  // APEX: f101 P14 P14_STATE_PROVINCE, export/f101/readable/application/pages/p00014.yaml:364.
  {key: "stateProvince", label: "State Province", kind: "text", max: 25},
  // APEX: f101 P14 P14_LATITUDE, export/f101/readable/application/pages/p00014.yaml:488.
  {key: "latitude", label: "Latitude", kind: "number", max: 255},
  // APEX: f101 P14 P14_LONGITUDE, export/f101/readable/application/pages/p00014.yaml:545.
  {key: "longitude", label: "Longitude", kind: "number", max: 255},
];

export const requestFields: readonly Field[] = [
  // APEX: f101 P16 P16_REQUEST_ID, export/f101/readable/application/pages/p00016.yaml:132.
  {key: "requestId", label: "Request ID", kind: "display", existingOnly: true},
  // APEX: f101 P16 P16_STATUS, export/f101/readable/application/pages/p00016.yaml:436.
  {key: "status", label: "Status", kind: "display", initial: "Draft"},
  // APEX: f101 P16 P16_EMPLOYEE_ID, export/f101/readable/application/pages/p00016.yaml:184.
  {key: "employeeId", label: "Employee", kind: "select", required: true, lov: "employees", numberValue: true},
  // APEX: f101 P16 P16_REASON, export/f101/readable/application/pages/p00016.yaml:372.
  {key: "reason", label: "Reason", kind: "select", required: true, lov: "request-reasons"},
  // APEX: f101 P16 P16_START_DATE, export/f101/readable/application/pages/p00016.yaml:248.
  {key: "startDate", label: "Start Date", kind: "date", required: true, max: 255, format: "YYYY-MM-DD"},
  // APEX: f101 P16 P16_END_DATE, export/f101/readable/application/pages/p00016.yaml:310.
  {key: "endDate", label: "End Date", kind: "date", required: true, max: 255, format: "YYYY-MM-DD"},
  // APEX: f101 P16 P16_CREATED, export/f101/readable/application/pages/p00016.yaml:492.
  {key: "created", label: "Created", kind: "display", format: "YYYY-MM-DD HH24:MI:SS"},
  // APEX: f101 P16 P16_UPDATED, export/f101/readable/application/pages/p00016.yaml:545.
  {key: "updated", label: "Updated", kind: "display", format: "YYYY-MM-DD HH24:MI:SS"},
];

export const loginFields: readonly Field[] = [
  // APEX: f101 P9999 P9999_USERNAME, export/f101/readable/application/pages/p09999.yaml:83.
  {key: "username", label: "Username", kind: "text", max: 100},
  // APEX: f101 P9999 P9999_PASSWORD, export/f101/readable/application/pages/p09999.yaml:144.
  {key: "password", label: "Password", kind: "password", max: 100},
  // APEX: f101 P9999 P9999_REMEMBER, export/f101/readable/application/pages/p09999.yaml:198.
  {key: "remember", label: "Remember username", kind: "checkbox"},
];

export const employeesColumns: readonly Column[] = [
  // APEX: f101 P2 Employees column EDIT, export/f101/readable/application/pages/p00002.yaml:301.
  {key: "edit", label: "Edit", link: "/employees/{employeeId}/edit", sortable: false, role: "EMPLOYEE"},
  // APEX: f101 P2 Employees column DETAILS, export/f101/readable/application/pages/p00002.yaml:251.
  {key: "details", label: "Details", link: "/employees/{employeeId}", sortable: false},
  // APEX: f101 P2 Employees column EMPLOYEE_ID, export/f101/readable/application/pages/p00002.yaml:352.
  {key: "employeeId", label: "Employee ID"},
  // APEX: f101 P2 Employees column FIRST_NAME, export/f101/readable/application/pages/p00002.yaml:393.
  {key: "firstName", label: "First Name"},
  // APEX: f101 P2 Employees column LAST_NAME, export/f101/readable/application/pages/p00002.yaml:434.
  {key: "lastName", label: "Last Name"},
  // APEX: f101 P2 Employees column EMAIL, export/f101/readable/application/pages/p00002.yaml:475.
  {key: "email", label: "Email"},
  // APEX: f101 P2 Employees column DEPARTMENT_ID, export/f101/readable/application/pages/p00002.yaml:210.
  {key: "departmentId", label: "Department", display: "departmentName"},
  // APEX: f101 P2 Employees column JOB_ID, export/f101/readable/application/pages/p00002.yaml:602.
  {key: "jobId", label: "Job", display: "jobTitle"},
  // APEX: f101 P2 Employees column HIRE_DATE, export/f101/readable/application/pages/p00002.yaml:557.
  {key: "hireDate", label: "Hire Date", format: "YYYY-MM-DD"},
  // APEX: f101 P2 Employees column SALARY, export/f101/readable/application/pages/p00002.yaml:643.
  {key: "salary", label: "Salary", format: "FML999G999G999G999G990D00"},
];

export const employeeDetailColumns: readonly Column[] = [
  // APEX: f101 P5 Details column EMPLOYEE_ID, export/f101/readable/application/pages/p00005.yaml:169.
  {key: "employeeId", label: "Employee Id"},
  // APEX: f101 P5 Details column FIRST_NAME, export/f101/readable/application/pages/p00005.yaml:201.
  {key: "firstName", label: "First Name"},
  // APEX: f101 P5 Details column LAST_NAME, export/f101/readable/application/pages/p00005.yaml:233.
  {key: "lastName", label: "Last Name"},
  // APEX: f101 P5 Details column EMAIL, export/f101/readable/application/pages/p00005.yaml:265.
  {key: "email", label: "Email"},
  // APEX: f101 P5 Details column DEPARTMENT_ID, export/f101/readable/application/pages/p00005.yaml:486.
  {key: "departmentId", label: "Department", display: "departmentName"},
  // APEX: f101 P5 Details column JOB_ID, export/f101/readable/application/pages/p00005.yaml:364.
  {key: "jobId", label: "Job", display: "jobTitle"},
  // APEX: f101 P5 Details column HIRE_DATE, export/f101/readable/application/pages/p00005.yaml:329.
  {key: "hireDate", label: "Hire Date", format: "YYYY-MM-DD"},
  // APEX: f101 P5 Details column SALARY, export/f101/readable/application/pages/p00005.yaml:400.
  {key: "salary", label: "Salary", format: "FML999G999G999G999G990D00"},
  // APEX: f101 P5 Details column PHONE_NUMBER, export/f101/readable/application/pages/p00005.yaml:297.
  {key: "phoneNumber", label: "Phone Number"},
  // APEX: f101 P5 Details column MANAGER_ID, export/f101/readable/application/pages/p00005.yaml:450.
  {key: "managerId", label: "Manager", display: "managerName"},
];

export const jobHistoryColumns: readonly Column[] = [
  // APEX: f101 P5 Job History column START_DATE, export/f101/readable/application/pages/p00005.yaml:774.
  {key: "startDate", label: "Start Date", format: "YYYY-MM-DD"},
  // APEX: f101 P5 Job History column END_DATE, export/f101/readable/application/pages/p00005.yaml:809.
  {key: "endDate", label: "End Date", format: "YYYY-MM-DD"},
  // APEX: f101 P5 Job History column YEARS, export/f101/readable/application/pages/p00005.yaml:844.
  {key: "years", label: "Years"},
  // APEX: f101 P5 Job History column JOB_TITLE, export/f101/readable/application/pages/p00005.yaml:710.
  {key: "jobTitle", label: "Job"},
  // APEX: f101 P5 Job History column DEPARTMENT_NAME, export/f101/readable/application/pages/p00005.yaml:742.
  {key: "departmentName", label: "Department"},
];

export const employeeDepartmentColumns: readonly Column[] = [
  // APEX: f101 P5 Department column DEPARTMENT_ID, export/f101/readable/application/pages/p00005.yaml:976.
  {key: "departmentId", label: "Department Id", display: "departmentId"},
  // APEX: f101 P5 Department column DEPARTMENT_NAME, export/f101/readable/application/pages/p00005.yaml:1008.
  {key: "departmentName", label: "Department Name"},
  // APEX: f101 P5 Department column MANAGER_ID, export/f101/readable/application/pages/p00005.yaml:1040.
  {key: "managerId", label: "Department Manager", display: "managerName"},
  // APEX: f101 P5 Department column STREET_ADDRESS, export/f101/readable/application/pages/p00005.yaml:1076.
  {key: "streetAddress", label: "Street Address"},
  // APEX: f101 P5 Department column POSTAL_CODE, export/f101/readable/application/pages/p00005.yaml:1108.
  {key: "postalCode", label: "Postal Code"},
  // APEX: f101 P5 Department column CITY, export/f101/readable/application/pages/p00005.yaml:1140.
  {key: "city", label: "City"},
  // APEX: f101 P5 Department column STATE_PROVINCE, export/f101/readable/application/pages/p00005.yaml:1172.
  {key: "stateProvince", label: "State Province"},
  // APEX: f101 P5 Department column COUNTRY_NAME, export/f101/readable/application/pages/p00005.yaml:1204.
  {key: "countryName", label: "Country Name"},
  // APEX: f101 P5 Department column REGION_NAME, export/f101/readable/application/pages/p00005.yaml:1236.
  {key: "regionName", label: "Region Name"},
];

export const jobColumns: readonly Column[] = [
  // APEX: f101 P8 Job Titles column JOB_TITLE, export/f101/readable/application/pages/p00008.yaml:772.
  {key: "jobTitle", label: "Job Title"},
  // APEX: f101 P8 Job Titles column JOB_ID, export/f101/readable/application/pages/p00008.yaml:717.
  {key: "jobId", label: "Job Code"},
  // APEX: f101 P8 Job Titles column CURRENT_EMPLOYEES, export/f101/readable/application/pages/p00008.yaml:827.
  {key: "currentEmployees", label: "Current Employees"},
  // APEX: f101 P8 Job Titles column PAST_EMPLOYEES, export/f101/readable/application/pages/p00008.yaml:874.
  {key: "pastEmployees", label: "Past Employees"},
  // APEX: f101 P8 Job Titles column MIN_SALARY, export/f101/readable/application/pages/p00008.yaml:921.
  {key: "minSalary", label: "Min Salary", format: "FML999G999G999G999G990D00"},
  // APEX: f101 P8 Job Titles column AVG_SALARY, export/f101/readable/application/pages/p00008.yaml:971.
  {key: "avgSalary", label: "Avg Salary", format: "FML999G999G999G999G990D00"},
  // APEX: f101 P8 Job Titles column MAX_SALARY, export/f101/readable/application/pages/p00008.yaml:1021.
  {key: "maxSalary", label: "Max Salary", format: "FML999G999G999G999G990D00"},
];

export const currentEmployeeColumns: readonly Column[] = [
  // APEX: f101 P8 Current Employees column EMPLOYEE_ID, export/f101/readable/application/pages/p00008.yaml:189.
  {key: "employeeId", label: "Employee ID"},
  // APEX: f101 P8 Current Employees column FIRST_NAME, export/f101/readable/application/pages/p00008.yaml:236.
  {key: "firstName", label: "First Name"},
  // APEX: f101 P8 Current Employees column LAST_NAME, export/f101/readable/application/pages/p00008.yaml:291.
  {key: "lastName", label: "Last Name"},
  // APEX: f101 P8 Current Employees column JOB_ID, export/f101/readable/application/pages/p00008.yaml:346.
  {key: "jobId", label: "JOB_ID", sortable: false},
  // APEX: f101 P8 Current Employees column EMAIL, export/f101/readable/application/pages/p00008.yaml:485.
  {key: "email", label: "Email"},
  // APEX: f101 P8 Current Employees column HIRE_DATE, export/f101/readable/application/pages/p00008.yaml:430.
  {key: "hireDate", label: "Hire Date", format: "YYYY-MM-DD"},
  // APEX: f101 P8 Current Employees column SALARY, export/f101/readable/application/pages/p00008.yaml:380.
  {key: "salary", label: "Salary", format: "FML999G999G999G999G990D00"},
];

export const pastEmployeeColumns: readonly Column[] = [
  // APEX: f101 P8 Past Employees column EMPLOYEE_ID, export/f101/readable/application/pages/p00008.yaml:1218.
  {key: "employeeId", label: "Employee ID"},
  // APEX: f101 P8 Past Employees column FIRST_NAME, export/f101/readable/application/pages/p00008.yaml:1265.
  {key: "firstName", label: "First Name"},
  // APEX: f101 P8 Past Employees column LAST_NAME, export/f101/readable/application/pages/p00008.yaml:1320.
  {key: "lastName", label: "Last Name"},
  // APEX: f101 P8 Past Employees column EMAIL, export/f101/readable/application/pages/p00008.yaml:1375.
  {key: "email", label: "Email"},
  // APEX: f101 P8 Past Employees column JOB_ID, export/f101/readable/application/pages/p00008.yaml:1430.
  {key: "jobId", label: "JOB_ID", sortable: false},
  // APEX: f101 P8 Past Employees column START_DATE, export/f101/readable/application/pages/p00008.yaml:1464.
  {key: "startDate", label: "Start Date", format: "YYYY-MM-DD"},
  // APEX: f101 P8 Past Employees column END_DATE, export/f101/readable/application/pages/p00008.yaml:1519.
  {key: "endDate", label: "End Date", format: "YYYY-MM-DD"},
];

export const drillDownColumns: readonly Column[] = [
  // APEX: f101 P10 Employee Drill Down column FIRST_NAME, export/f101/readable/application/pages/p00010.yaml:149.
  {key: "firstName", label: "First Name"},
  // APEX: f101 P10 Employee Drill Down column LAST_NAME, export/f101/readable/application/pages/p00010.yaml:190.
  {key: "lastName", label: "Last Name"},
  // APEX: f101 P10 Employee Drill Down column DEPARTMENT_ID, export/f101/readable/application/pages/p00010.yaml:430.
  {key: "departmentId", label: "Department", display: "departmentName"},
  // APEX: f101 P10 Employee Drill Down column JOB_ID, export/f101/readable/application/pages/p00010.yaml:335.
  {key: "jobId", label: "Job", display: "jobTitle"},
  // APEX: f101 P10 Employee Drill Down column HIRE_DATE, export/f101/readable/application/pages/p00010.yaml:290.
  {key: "hireDate", label: "Hire Date", format: "YYYY-MM-DD"},
  // APEX: f101 P10 Employee Drill Down column EMAIL, export/f101/readable/application/pages/p00010.yaml:231.
  {key: "email", label: "Email"},
];

export const requestColumns: readonly Column[] = [
  // APEX: f101 P15 Requests column REQUEST_ID, export/f101/readable/application/pages/p00015.yaml:289.
  {key: "requestId", label: "Request ID", link: "/requests/{requestId}"},
  // APEX: f101 P15 Requests column STATUS, export/f101/readable/application/pages/p00015.yaml:461.
  {key: "status", label: "Status"},
  // APEX: f101 P15 Requests column EMPLOYEE_ID, export/f101/readable/application/pages/p00015.yaml:161.
  {key: "employeeId", label: "Employee", display: "employeeName"},
  // APEX: f101 P15 Requests column REASON, export/f101/readable/application/pages/p00015.yaml:420.
  {key: "reason", label: "Reason"},
  // APEX: f101 P15 Days computation, export/f101/f101.sql:26554.
  {key: "days", label: "Days", sortable: false},
  // APEX: f101 P15 Requests column START_DATE, export/f101/readable/application/pages/p00015.yaml:330.
  {key: "startDate", label: "Start Date", format: "YYYY-MM-DD"},
  // APEX: f101 P15 Requests column END_DATE, export/f101/readable/application/pages/p00015.yaml:375.
  {key: "endDate", label: "End Date", format: "YYYY-MM-DD"},
  // APEX: f101 P15 Requests column UPDATED, export/f101/readable/application/pages/p00015.yaml:244.
  {key: "updated", label: "Updated", format: "SINCE"},
];

export const gridColumns: readonly Column[] = [
  // APEX: f101 P22 Quick Edit column EMPLOYEE_ID, export/f101/readable/application/pages/p00022.yaml:214.
  {key: "employeeId", label: "Employee ID"},
  // APEX: f101 P22 Quick Edit column FIRST_NAME, export/f101/readable/application/pages/p00022.yaml:261.
  {key: "firstName", label: "First Name"},
  // APEX: f101 P22 Quick Edit column LAST_NAME, export/f101/readable/application/pages/p00022.yaml:316.
  {key: "lastName", label: "Last Name"},
  // APEX: f101 P22 Quick Edit column JOB_ID, export/f101/readable/application/pages/p00022.yaml:536.
  {key: "jobId", label: "Job", display: "jobTitle"},
  // APEX: f101 P22 Quick Edit column DEPARTMENT_ID, export/f101/readable/application/pages/p00022.yaml:744.
  {key: "departmentId", label: "Department", display: "departmentName"},
  // APEX: f101 P22 Quick Edit column MANAGER_ID, export/f101/readable/application/pages/p00022.yaml:689.
  {key: "managerId", label: "Manager", display: "managerName"},
  // APEX: f101 P22 Quick Edit column HIRE_DATE, export/f101/readable/application/pages/p00022.yaml:481.
  {key: "hireDate", label: "Hire Date", format: "YYYY-MM-DD"},
  // APEX: f101 P22 Quick Edit column SALARY, export/f101/readable/application/pages/p00022.yaml:592.
  {key: "salary", label: "Salary", format: "FML999G999G999G999G990"},
  // APEX: f101 P22 Quick Edit column EMAIL, export/f101/readable/application/pages/p00022.yaml:371.
  {key: "email", label: "Email"},
];

export const gridFields: readonly Field[] = [
  // APEX: f101 P22 Quick Edit column FIRST_NAME, export/f101/readable/application/pages/p00022.yaml:261.
  {key: "firstName", label: "First Name", kind: "text", max: 20},
  // APEX: f101 P22 Quick Edit column LAST_NAME, export/f101/readable/application/pages/p00022.yaml:316.
  {key: "lastName", label: "Last Name", kind: "text", required: true, max: 25},
  // APEX: f101 P22 Quick Edit column DEPARTMENT_ID, export/f101/readable/application/pages/p00022.yaml:744.
  {key: "departmentId", label: "Department", kind: "select", lov: "departments", numberValue: true},
  // APEX: f101 P22 Quick Edit column MANAGER_ID, export/f101/readable/application/pages/p00022.yaml:689.
  {key: "managerId", label: "Manager", kind: "select", lov: "managers", numberValue: true},
  // APEX: f101 P22 Quick Edit column JOB_ID, export/f101/readable/application/pages/p00022.yaml:536.
  {key: "jobId", label: "Job", kind: "select", required: true, lov: "jobs"},
  // APEX: f101 P22 Quick Edit column HIRE_DATE, export/f101/readable/application/pages/p00022.yaml:481,508.
  {key: "hireDate", label: "Hire Date", kind: "date", required: true, format: "YYYY-MM-DD"},
  // APEX: f101 P22 Quick Edit column SALARY, export/f101/readable/application/pages/p00022.yaml:592,615.
  {key: "salary", label: "Salary", kind: "number", format: "FML999G999G999G999G990"},
  // APEX: f101 P22 Quick Edit column COMMISSION_PCT, export/f101/readable/application/pages/p00022.yaml:642.
  {key: "commissionPct", label: "Comm. %", kind: "number"},
  // APEX: f101 P22 Quick Edit column EMAIL, export/f101/readable/application/pages/p00022.yaml:371.
  {key: "email", label: "Email", kind: "text", required: true, max: 25},
  // APEX: f101 P22 Quick Edit column PHONE_NUMBER, export/f101/readable/application/pages/p00022.yaml:426.
  {key: "phoneNumber", label: "Phone Number", kind: "text", max: 20},
];
