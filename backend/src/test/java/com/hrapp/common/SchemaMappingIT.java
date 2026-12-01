package com.hrapp.common;

import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.paging.SortSpec;
import com.hrapp.common.paging.Specs;
import com.hrapp.common.util.DbClock;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.Employee;
import com.hrapp.domain.entity.Request;
import com.hrapp.domain.entity.Task;
import com.hrapp.domain.entity.TaskComment;
import com.hrapp.domain.entity.TaskHistory;
import com.hrapp.domain.entity.TaskParameter;
import com.hrapp.domain.entity.WorkflowActivity;
import com.hrapp.domain.entity.WorkflowAudit;
import com.hrapp.domain.entity.WorkflowInstance;
import com.hrapp.domain.entity.WorkflowVariable;
import com.hrapp.domain.repository.EmployeeRepository;
import com.hrapp.domain.repository.RequestRepository;
import com.hrapp.domain.repository.TaskCommentRepository;
import com.hrapp.domain.repository.TaskHistoryRepository;
import com.hrapp.domain.repository.TaskParameterRepository;
import com.hrapp.domain.repository.TaskRepository;
import com.hrapp.domain.repository.WorkflowActivityRepository;
import com.hrapp.domain.repository.WorkflowAuditRepository;
import com.hrapp.domain.repository.WorkflowInstanceRepository;
import com.hrapp.domain.repository.WorkflowVariableRepository;
import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The application context only starts when Hibernate validates every entity against
 * ddl/schema.sql (ddl-auto=validate); these tests add a read of every table / view of the seed
 * and a write of every entity the application inserts.
 */
class SchemaMappingIT extends AbstractIntegrationTest {

    @Autowired
    ApplicationContext context;
    @Autowired
    EmployeeRepository employees;
    @Autowired
    RequestRepository requests;
    @Autowired
    WorkflowInstanceRepository workflows;
    @Autowired
    WorkflowActivityRepository activities;
    @Autowired
    WorkflowVariableRepository variables;
    @Autowired
    WorkflowAuditRepository audits;
    @Autowired
    TaskRepository tasks;
    @Autowired
    TaskParameterRepository taskParameters;
    @Autowired
    TaskCommentRepository taskComments;
    @Autowired
    TaskHistoryRepository taskHistory;
    @Autowired
    DbClock dbClock;
    @Autowired
    TransactionTemplate tx;

    @Test
    @SuppressWarnings("rawtypes")
    void everyTableAndViewOfTheSchemaHasARepositoryThatReadsTheSeed() {
        List<String> relations = jdbc.queryForList("""
                select table_name from information_schema.tables where table_schema = 'public'
                and table_name not in ('flyway_schema_history', 'request_transition_history') order by 1""", String.class);
        Map<String, JpaRepository> repositories = context.getBeansOfType(JpaRepository.class);
        assertThat(repositories).hasSize(relations.size());
        long entityRows = 0;
        for (JpaRepository repository : repositories.values()) {
            entityRows += repository.findAll().size();
        }
        long tableRows = 0;
        for (String relation : relations) {
            tableRows += jdbc.queryForObject("select count(*) from " + relation, Long.class);
        }
        assertThat(entityRows).isEqualTo(tableRows).isGreaterThan(200);
    }

    @Test
    void employeeIdentityAndAssociations() {
        Employee e = new Employee();
        e.setFirstName("Test");
        e.setLastName("Person");
        e.setEmail("TPERSON");
        e.setHireDate(LocalDate.of(2020, 1, 15));
        e.setJobId("IT_PROG");
        e.setSalary(new BigDecimal("4200.50"));
        e.setManagerId(103);
        e.setDepartmentId(60);
        Integer id = employees.save(e).getEmployeeId();
        assertThat(id).isEqualTo(207);

        tx.executeWithoutResult(status -> {
            Employee loaded = employees.findById(id).orElseThrow();
            assertThat(loaded.getJob().getJobTitle()).isEqualTo("Programmer");
            assertThat(loaded.getDepartment().getDepartmentName()).isEqualTo("IT");
            assertThat(loaded.getManager().getLastName()).isEqualTo("James");
            assertThat(loaded.getDepartment().getLocation().getCountry().getRegion().getRegionName()).isNotBlank();
        });
    }

    @Test
    void requestTimestampsAreMaintainedByTheDatabase() {
        Request r = new Request();
        r.setEmployeeId(100);
        r.setStartDate(LocalDate.of(2030, 1, 2));
        r.setEndDate(LocalDate.of(2030, 1, 1));
        r.setReason("Vacation");
        Request saved = requests.saveAndFlush(r);
        assertThat(saved.getStatus()).isEqualTo(RequestStatus.DRAFT.dbValue());
        assertThat(saved.getCreated()).isNotNull();
        assertThat(saved.getUpdated()).isNull();

        jdbc.update("update requests set created = created - interval '1 hour', updated = updated - interval '1 hour' where request_id = ?",
                saved.getRequestId());
        Request stale = requests.findById(saved.getRequestId()).orElseThrow();
        stale.setStatus(RequestStatus.UNDER_REVIEW.dbValue());
        Request updated = requests.saveAndFlush(stale);
        assertThat(updated.getUpdated()).isAfter(updated.getCreated());
        assertThat(RequestStatus.fromDbValue(updated.getStatus())).contains(RequestStatus.UNDER_REVIEW);
    }

    @Test
    void workflowAndTaskEntitiesCanBeInserted() {
        WorkflowInstance wf = new WorkflowInstance();
        wf.setTitle("[1] Vacation requested by Steven King");
        wf.setInitiator("EMPLOYEE");
        wf.setRequestId(1L);
        wf = workflows.saveAndFlush(wf);
        assertThat(wf.getCreatedOn()).isNotNull();
        assertThat(wf.getLastUpdatedOn()).isNotNull();
        assertThat(wf.getState()).isEqualTo("ACTIVE");

        WorkflowActivity activity = new WorkflowActivity();
        activity.setWorkflowId(wf.getWorkflowId());
        activity.setStaticId("manual_approval");
        activity.setName("Manual Approval");
        activity.setType("HUMAN_TASK");
        activity.setState("WAITING");
        activity.setStartTime(dbClock.now());
        activity = activities.saveAndFlush(activity);

        WorkflowVariable variable = new WorkflowVariable();
        variable.setWorkflowId(wf.getWorkflowId());
        variable.setStaticId("TASK_OUTCOME");
        variable.setVariableType("VARIABLE");
        variables.saveAndFlush(variable);

        WorkflowAudit audit = new WorkflowAudit();
        audit.setWorkflowId(wf.getWorkflowId());
        audit.setActivityId(activity.getActivityId());
        audit.setAction("CREATE");
        assertThat(audits.saveAndFlush(audit).getCreatedOn()).isNotNull();

        Task task = new Task();
        task.setWorkflowId(wf.getWorkflowId());
        task.setActivityId(activity.getActivityId());
        task.setSubject(wf.getTitle());
        task = tasks.saveAndFlush(task);
        assertThat(task.getPriority()).isEqualTo(3);
        assertThat(task.getState()).isEqualTo("UNASSIGNED");

        TaskParameter parameter = new TaskParameter();
        parameter.setTaskId(task.getTaskId());
        parameter.setParamStaticId("REASON");
        parameter.setParamValue("Vacation");
        taskParameters.saveAndFlush(parameter);
        assertThat(taskParameters.findById(new TaskParameter.Key(task.getTaskId(), "REASON"))).isPresent();

        TaskComment comment = new TaskComment();
        comment.setTaskId(task.getTaskId());
        comment.setText("ok");
        assertThat(taskComments.saveAndFlush(comment).getCreatedOn()).isNotNull();

        TaskHistory history = new TaskHistory();
        history.setTaskId(task.getTaskId());
        history.setEventType("CREATE");
        assertThat(taskHistory.saveAndFlush(history).getEventTimestamp()).isNotNull();
    }

    @Test
    void specsSortSpecAndPageEnvelopeWorkTogether() {
        SortSpec sort = SortSpec.of("employeeId", "lastName")
                .map("departmentName", "department.departmentName").defaultSort("employeeId");
        Specification<Employee> spec = Specs.<Employee>all()
                .and(Specs.eq("departmentId", 60))
                .and(Specs.contains("PROG", "lastName", "job.jobTitle"));
        Page<Employee> page = employees.findAll(spec,
                new PageQuery(0, 2, List.of("departmentName,desc", "lastName"), null).toPageable(sort));
        PageResponse<String> response = PageResponse.of(page, Employee::getLastName);

        assertThat(response.totalElements()).isEqualTo(5);
        assertThat(response.totalPages()).isEqualTo(3);
        assertThat(response.content()).containsExactly("Jackson", "James");
        assertThat(response.page()).isZero();
        assertThat(response.size()).isEqualTo(2);

        assertThat(employees.count(Specs.<Employee>all().and(Specs.eq("departmentId", null)).and(Specs.contains(" ", "lastName"))))
                .isEqualTo(107);
        assertThat(employees.count(Specs.contains("100", "employeeId"))).isEqualTo(1);
        assertThat(employees.count(Specs.isNull("department.departmentName"))).isEqualTo(1);
    }

    @Test
    void databaseIsResetBetweenTests() {
        assertThat(employees.count()).isEqualTo(107);
        assertThat(jdbc.queryForObject("select count(*) from requests", Long.class)).isEqualTo(6);
    }
}
