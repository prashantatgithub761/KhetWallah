package com.prashant.KhetWallah.system;

import org.junit.jupiter.api.Test;
import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;

import javax.sql.DataSource;
import java.sql.SQLException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class StatusControllerTest {
    private final ApplicationAvailability availability = mock(ApplicationAvailability.class);
    private final DataSource database = mock(DataSource.class);
    private final DefaultResourceLoader files = spy(new DefaultResourceLoader());
    private final StatusController controller = new StatusController(availability, database, files);

    @Test
    void refusesTrafficUntilStartupFinishes() {
        when(availability.getReadinessState()).thenReturn(ReadinessState.REFUSING_TRAFFIC);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, controller.getStatus().getStatusCode());
        verifyNoInteractions(database);
    }

    @Test
    void incompleteHomepageFailsBeforeConnectingToDatabase() {
        when(availability.getReadinessState()).thenReturn(ReadinessState.ACCEPTING_TRAFFIC);
        doReturn(mock(Resource.class)).when(files).getResource("classpath:static/marketplace.css");
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, controller.getStatus().getStatusCode());
        verifyNoInteractions(database);
    }

    @Test
    void databaseFailureGivesAGenericUncachedResponse() throws Exception {
        when(availability.getReadinessState()).thenReturn(ReadinessState.ACCEPTING_TRAFFIC);
        when(database.getConnection()).thenThrow(new SQLException("private connection details"));
        var result = controller.getStatus();
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, result.getStatusCode());
        assertEquals("no-store", result.getHeaders().getCacheControl());
        assertEquals("Temporarily unavailable", result.getBody().get("message"));
        verify(database).getConnection();
    }
}
