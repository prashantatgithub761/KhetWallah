package com.prashant.KhetWallah.listing;

import com.cloudinary.Cloudinary;

import javax.net.ssl.HttpsURLConnection;
import java.io.IOException;
import java.net.URI;
import java.nio.file.NoSuchFileException;
import java.util.Map;

final class CloudinaryListingPhotos {

    private static final String DELIVERY_TYPE = "authenticated";
    private static final int MAX_IMAGE_BYTES = 5 * 1024 * 1024;
    private static final int CONNECT_TIMEOUT_MS = 5_000;
    private static final int READ_TIMEOUT_MS = 15_000;
    private static final int SDK_TIMEOUT_SECONDS = 15;
    private final Cloudinary cloudinary;

    CloudinaryListingPhotos(String cloudinaryUrl) {
        this.cloudinary = configure(cloudinaryUrl);
    }

    void upload(String name, byte[] jpeg) throws IOException {
        String id = publicId(name);
        try {
            var result = cloudinary.uploader().upload(jpeg, Map.of(
                    "resource_type", "image",
                    "type", DELIVERY_TYPE,
                    "public_id", id,
                    "overwrite", false,
                    "filename", "crop.jpg"));
            if (!id.equals(result.get("public_id")) || !"jpg".equals(result.get("format"))) {
                throw new IOException("Cloudinary returned an unexpected upload result");
            }
        } catch (RuntimeException exception) {
            throw new IOException("Cloudinary upload failed");
        }
    }

    byte[] read(String name) throws IOException {
        // Keep the signed URL on the server so every read goes through listing visibility checks.
        String signedUrl = cloudinary.url()
                .secure(true).type(DELIVERY_TYPE).signed(true)
                .format("jpg").generate(publicId(name));
        HttpsURLConnection connection = (HttpsURLConnection) URI.create(signedUrl).toURL().openConnection();
        connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
        connection.setReadTimeout(READ_TIMEOUT_MS);
        connection.setInstanceFollowRedirects(false);
        try {
            int status = connection.getResponseCode();
            if (status == 404) {
                throw new NoSuchFileException(name);
            }
            if (status != 200) {
                throw new IOException("Cloudinary read failed");
            }
            try (var input = connection.getInputStream()) {
                byte[] jpeg = input.readNBytes(MAX_IMAGE_BYTES + 1);
                if (jpeg.length == 0 || jpeg.length > MAX_IMAGE_BYTES) {
                    throw new IOException("Cloudinary returned an invalid photo size");
                }
                return jpeg;
            }
        } finally {
            connection.disconnect();
        }
    }

    void delete(String name) throws IOException {
        try {
            var response = cloudinary.uploader().destroy(publicId(name), Map.of(
                    "resource_type", "image",
                    "type", DELIVERY_TYPE,
                    "invalidate", true));
            Object result = response.get("result");
            if (!"ok".equals(result) && !"not found".equals(result)) {
                throw new IOException("Cloudinary did not confirm deletion");
            }
        } catch (RuntimeException exception) {
            throw new IOException("Cloudinary deletion failed");
        }
    }

    private static Cloudinary configure(String value) {
        try {
            URI url = URI.create(value);
            String credentials = url.getUserInfo();
            if ("cloudinary".equals(url.getScheme())
                    && url.getHost() != null && url.getHost().matches("[a-zA-Z0-9_-]+")
                    && credentials != null && credentials.matches("[^:]+:.+")
                    && url.getPort() == -1 && url.getPath().isEmpty()
                    && url.getQuery() == null && url.getFragment() == null) {
                int separator = credentials.indexOf(':');
                return new Cloudinary(Map.of(
                        "cloud_name", url.getHost(),
                        "api_key", credentials.substring(0, separator),
                        "api_secret", credentials.substring(separator + 1),
                        "secure", true,
                        "timeout", SDK_TIMEOUT_SECONDS));
            }
        } catch (RuntimeException exception) {
            // Parsing errors can contain the original credential string.
        }
        throw new IllegalStateException("CLOUDINARY_URL must be the connection URL from Cloudinary's API Keys page");
    }

    private static String publicId(String name) {
        return "khetwallah/listings/" + name.substring(0, name.length() - ".jpg".length());
    }
}
