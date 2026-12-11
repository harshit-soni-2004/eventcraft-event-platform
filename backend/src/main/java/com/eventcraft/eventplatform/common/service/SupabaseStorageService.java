package com.eventcraft.eventplatform.common.service;

import com.eventcraft.eventplatform.common.api.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class SupabaseStorageService {

    private static final Logger log = LoggerFactory.getLogger(SupabaseStorageService.class);
    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );
    private static final Map<String, String> EXT_BY_TYPE = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif"
    );

    private final String supabaseUrl;
    private final String bucket;
    private final String serviceKey;
    private final boolean configured;
    private final HttpClient httpClient;

    public SupabaseStorageService(
            @Value("${app.supabase.url:}") String supabaseUrl,
            @Value("${app.supabase.bucket:uploads}") String bucket,
            @Value("${app.supabase.service-key:}") String serviceKey
    ) {
        this.supabaseUrl = supabaseUrl.replaceAll("/+$", "");
        this.bucket = bucket.isBlank() ? "uploads" : bucket.trim();
        this.serviceKey = serviceKey.trim();
        this.configured = !this.supabaseUrl.isBlank() && !this.serviceKey.isBlank();
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public String uploadImage(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Uploaded file exceeds maximum allowed size");
        }
        String contentType = file.getContentType();
        String normalizedType = contentType != null ? contentType.toLowerCase() : "";
        if (!ALLOWED_CONTENT_TYPES.contains(normalizedType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG, WebP, or GIF images are allowed");
        }
        if (!configured) {
            log.warn("Supabase storage credentials not configured; skipping upload for {}", file.getOriginalFilename());
            return null;
        }

        String ext = EXT_BY_TYPE.getOrDefault(normalizedType, "bin");
        String objectName = UUID.randomUUID() + "." + ext;
        String uploadEndpoint = supabaseUrl + "/storage/v1/object/" + bucket + "/" + objectName;

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(uploadEndpoint))
                    .timeout(Duration.ofSeconds(20))
                    .header("Authorization", "Bearer " + serviceKey)
                    .header("apikey", serviceKey)
                    .header("Content-Type", normalizedType)
                    .header("x-upsert", "true")
                    .PUT(HttpRequest.BodyPublishers.ofByteArray(file.getBytes()))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Supabase storage upload failed with status {}: {}", response.statusCode(), response.body());
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to upload image to Supabase Storage");
            }

            return supabaseUrl + "/storage/v1/object/public/" + bucket + "/" + objectName;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to upload image to Supabase Storage");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Image upload interrupted");
        }
    }
}
