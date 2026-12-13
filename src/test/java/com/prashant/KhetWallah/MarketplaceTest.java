package com.prashant.KhetWallah;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Profile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import java.lang.annotation.Retention;
import java.lang.annotation.Target;
import java.util.UUID;

import static java.lang.annotation.ElementType.TYPE;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

/** All full application tests use a private database and disable external side effects. */
@Target(TYPE)
@Retention(RUNTIME)
@SpringBootTest
@ActiveProfiles("integration")
@TestPropertySource("classpath:marketplace-test.properties")
@Import(TestDatabase.class)
public @interface MarketplaceTest {
}

@TestConfiguration(proxyBeanMethods = false)
@Profile("integration")
class TestDatabase {
    @Bean
    HikariDataSource dataSource() {
        // Construct the pool explicitly so normal Spring/hosting database settings cannot redirect tests.
        HikariDataSource pool = new HikariDataSource();
        pool.setMaximumPoolSize(4);
        String password = System.getenv("TEST_DB_PASSWORD");
        if (password == null || password.isBlank()) {
            pool.setJdbcUrl("jdbc:h2:mem:" + UUID.randomUUID() + ";MODE=MySQL;DATABASE_TO_LOWER=TRUE");
            pool.setUsername("sa");
        } else {
            pool.setJdbcUrl("jdbc:mysql://127.0.0.1:3306/khetwallah_integration_test");
            pool.setUsername("khetwallah_test");
            pool.setPassword(password);
        }
        return pool;
    }
}
