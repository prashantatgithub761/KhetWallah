package com.prashant.KhetWallah;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@MarketplaceTest
@AutoConfigureMockMvc
class KhetWallahTests {
    @Autowired MockMvc mvc;

    @Test
    void startupServesHealthAndListingsToGuests() throws Exception {
        mvc.perform(get("/api/status"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.application").value("KhetWallah"));
        mvc.perform(get("/api/listings").param("size", "6"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content").isArray());
    }

    @Test
    void guestCanLoadEveryHomepageAssetIncludingVersionedUrls() throws Exception {
        mvc.perform(get("/")).andExpect(status().isOk()).andExpect(forwardedUrl("index.html"));
        var page = mvc.perform(get("/index.html")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        var assets = Pattern.compile("<(?:script|img|link)\\b[^>]*?\\b(?:src|href)=\"(/[^\" ]+)\"").matcher(page);
        int checked = 0;
        while (assets.find()) {
            String url = assets.group(1);
            var file = mvc.perform(get(url)).andExpect(status().isOk()).andReturn().getResponse();
            assertTrue(file.getContentAsByteArray().length > 0, url);
            checked++;
        }
        assertTrue(checked > 0, "No homepage assets were checked");
    }
}
