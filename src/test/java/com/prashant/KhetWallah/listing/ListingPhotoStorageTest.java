package com.prashant.KhetWallah.listing;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ListingPhotoStorageTest {

    @TempDir
    Path directory;

    @Test
    void remoteUploadSurvivesAStorageRestartAndLegacyFilesRemainReadable() throws Exception {
        byte[] jpeg = {1, 2, 3};
        var cloud = mock(CloudinaryListingPhotos.class);
        var oldStorage = new ListingPhotoStorage(directory.toString(), "");
        String legacyReference = oldStorage.write(jpeg);

        String reference = new ListingPhotoStorage(directory, cloud).write(jpeg);
        var name = ArgumentCaptor.forClass(String.class);
        verify(cloud).upload(name.capture(), eq(jpeg));
        assertEquals("cloudinary:" + name.getValue(), reference);
        assertFalse(Files.exists(directory.resolve(name.getValue())));

        when(cloud.read(name.getValue())).thenReturn(jpeg);
        var restarted = new ListingPhotoStorage(directory, cloud);
        assertArrayEquals(jpeg, restarted.read(reference));
        assertArrayEquals(jpeg, restarted.read(legacyReference));

        restarted.deleteQuietly(reference);
        verify(cloud).delete(name.getValue());
        assertTrue(Files.isRegularFile(directory.resolve(legacyReference)));
    }

    @Test
    void aFailedRemoteUploadDoesNotFallBackToTemporaryDisk() throws Exception {
        var cloud = mock(CloudinaryListingPhotos.class);
        doThrow(new IOException()).when(cloud).upload(anyString(), any());
        var storage = new ListingPhotoStorage(directory, cloud);

        var error = assertThrows(ResponseStatusException.class, () -> storage.write(new byte[]{1}));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.getStatusCode());
        try (var files = Files.list(directory)) {
            assertEquals(0, files.count());
        }
    }

    @Test
    void invalidConfigurationIsReportedWithoutIncludingTheCredential() {
        String fake = "cloudinary://fake-key:<fake-secret>@example";
        var error = assertThrows(IllegalStateException.class,
                () -> new ListingPhotoStorage(directory.toString(), fake));
        assertTrue(error.getMessage().contains("CLOUDINARY_URL"));
        assertFalse(error.getMessage().contains("fake-secret"));
        assertNull(error.getCause());
    }
}
