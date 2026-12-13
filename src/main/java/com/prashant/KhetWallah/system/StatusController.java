package com.prashant.KhetWallah.system;

import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

@RestController
public class StatusController {
    private static final List<String> HOMEPAGE_FILES = List.of(
            "index.html", "theme.css", "marketplace.css", "images/harvest-market.webp");
    private final ApplicationAvailability availability;
    private final DataSource database;
    private final ResourceLoader resources;

    public StatusController(ApplicationAvailability availability, DataSource database, ResourceLoader resources) {
        this.availability = availability;
        this.database = database;
        this.resources = resources;
    }

    @GetMapping("/api/status")
    public ResponseEntity<Map<String, String>> getStatus() {
        boolean ready = availability.getReadinessState() == ReadinessState.ACCEPTING_TRAFFIC
                && HOMEPAGE_FILES.stream().allMatch(file ->
                        resources.getResource("classpath:static/" + file).isReadable())
                && canReadListings();
        return ResponseEntity.status(ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE)
                .cacheControl(CacheControl.noStore())
                .body(Map.of("application", "KhetWallah",
                        "message", ready ? "Connecting farmers and buyers" : "Temporarily unavailable"));
    }

    private boolean canReadListings() {
        try (var connection = database.getConnection(); var statement = connection.createStatement()) {
            statement.setQueryTimeout(2);
            // Check table access even for an empty marketplace, without reading any user data.
            statement.executeQuery("SELECT id FROM produce_listings WHERE 1 = 0").close();
            return true;
        } catch (SQLException ignored) {
            return false;
        }
    }
}
