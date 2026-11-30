package com.hrapp.requests;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Scheduled replacement of the manual script {@code sql/purge_tasks.sql}. Schedule
 * {@code hr.purge.cron} (PURGE_CRON), switch {@code hr.purge.enabled} (PURGE_ENABLED, default off).
 */
@Component
public class PurgeJob {

    private static final Logger log = LoggerFactory.getLogger(PurgeJob.class);

    private final PurgeService service;
    private final PurgeProperties properties;

    public PurgeJob(PurgeService service, PurgeProperties properties) {
        this.service = service;
        this.properties = properties;
    }

    /** @return the deleted row counts, or an empty map when the job is disabled */
    @Scheduled(cron = "${hr.purge.cron}")
    public Map<String, Integer> run() {
        if (!properties.enabled()) {
            log.debug("Purge job skipped: hr.purge.enabled=false");
            return Map.of();
        }
        Map<String, Integer> deleted = service.purge();
        log.info("Purge job deleted {}", deleted);
        return deleted;
    }
}
