package com.prashant.KhetWallah.listing;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.UUID;
import java.util.regex.Pattern;

@Component
public class ListingPhotoStorage {

    private static final String CLOUD_PREFIX = "cloudinary:";
    private static final Pattern FILENAME = Pattern.compile(
            "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.jpg");
    private static final System.Logger LOG = System.getLogger(ListingPhotoStorage.class.getName());

    private final Path directory;
    private final CloudinaryListingPhotos cloud;

    @Autowired
    public ListingPhotoStorage(@Value("${app.upload-dir}") String directory,
                               @Value("${app.photos.cloudinary-url}") String cloudinaryUrl) {
        this(Path.of(directory), cloudinaryUrl.isBlank() ? null : new CloudinaryListingPhotos(cloudinaryUrl));
    }

    ListingPhotoStorage(Path directory, CloudinaryListingPhotos cloud) {
        this.directory = directory.toAbsolutePath().normalize();
        this.cloud = cloud;
    }

    String write(byte[] jpeg) {
        String name = UUID.randomUUID() + ".jpg";
        String reference = cloud == null ? name : CLOUD_PREFIX + name;

        try {
            if (cloud != null) {
                cloud.upload(name, jpeg);
            } else {
                Files.createDirectories(directory);
                Files.write(directory.resolve(name), jpeg, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            }
            return reference;
        } catch (IOException exception) {
            deleteQuietly(reference);
            throw unavailable("Could not save the photo. Please try again.");
        }
    }

    byte[] read(String reference) {
        if (reference == null) {
            throw notFound();
        }
        boolean remote = reference.startsWith(CLOUD_PREFIX);
        String name = remote ? reference.substring(CLOUD_PREFIX.length()) : reference;
        if (!FILENAME.matcher(name).matches()) {
            throw notFound();
        }

        try {
            return remote ? configuredCloud().read(name) : Files.readAllBytes(directory.resolve(name));
        } catch (NoSuchFileException exception) {
            throw notFound();
        } catch (IOException exception) {
            throw unavailable("Photo storage is temporarily unavailable. Please try again.");
        }
    }

    void deleteQuietly(String reference) {
        if (reference == null) {
            return;
        }
        boolean remote = reference.startsWith(CLOUD_PREFIX);
        String name = remote ? reference.substring(CLOUD_PREFIX.length()) : reference;
        if (!FILENAME.matcher(name).matches()) {
            return;
        }

        try {
            if (remote) {
                configuredCloud().delete(name);
            } else {
                Files.deleteIfExists(directory.resolve(name));
            }
        } catch (IOException exception) {
            LOG.log(System.Logger.Level.WARNING, "Could not remove unused listing photo {0}", reference);
        }
    }

    private CloudinaryListingPhotos configuredCloud() throws IOException {
        if (cloud == null) {
            throw new IOException("Cloudinary is not configured");
        }
        return cloud;
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Photo not found");
    }

    private static ResponseStatusException unavailable(String message) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, message);
    }
}
