package com.tcs.hr.repository;

import com.tcs.hr.domain.TaskComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P7 Comments region, export/f101/readable/application/pages/p00007.yaml:1108.
public interface TaskCommentRepository extends JpaRepository<TaskComment, Long>, JpaSpecificationExecutor<TaskComment> {
}
