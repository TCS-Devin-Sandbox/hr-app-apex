package com.hrapp.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/** Turns on {@code @Scheduled}. Jobs live in their slice package and guard themselves with an enabled flag. */
@Configuration
@EnableScheduling
public class SchedulingConfig {
}
