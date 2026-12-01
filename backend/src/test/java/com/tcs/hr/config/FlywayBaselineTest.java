package com.tcs.hr.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;

class FlywayBaselineTest {
    @Test
    void v1MatchesPhase1SchemaByteForByte() throws Exception {
        assertThat(Files.mismatch(Path.of("../ddl/schema.sql"),
                Path.of("src/main/resources/db/migration/V1__init_schema.sql"))).isEqualTo(-1);
    }
}
