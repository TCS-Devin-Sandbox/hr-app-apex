package com.hrapp.requests;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Block {@code hr.purge} of application.yml.
 *
 * @param enabled false by default: the purge deletes every request (ddl P1-5, T9)
 * @param cron    Spring cron expression of the schedule
 */
@ConfigurationProperties("hr.purge")
public record PurgeProperties(boolean enabled, String cron) {
}
