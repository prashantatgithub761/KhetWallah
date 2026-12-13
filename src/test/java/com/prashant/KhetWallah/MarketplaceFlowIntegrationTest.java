package com.prashant.KhetWallah;

import com.prashant.KhetWallah.mail.EmailSender;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.http.MediaType.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.response.SecurityMockMvcResultMatchers.authenticated;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@MarketplaceTest
@AutoConfigureMockMvc
@Transactional
class MarketplaceFlowIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired EntityManager entities;
    @MockitoBean EmailSender mail;

    @Test
    void farmerAndBuyerCanCompleteAPhotoListingOrderAndReview() throws Exception {
        when(mail.isConfigured()).thenReturn(true);
        var farmer = registerAndLogin("Farmer");
        var buyer = registerAndLogin("Buyer");
        String crop = "Tomato " + UUID.randomUUID();
        var created = send(farmer, "/api/listings", Map.of(
                "produceName", crop, "availableQuantityKg", 10, "pricePerKg", 25, "pickupArea", "Meerut"))
                .andExpect(status().isCreated());
        String listingId = field(created, "id");
        String listing = "/api/listings/" + listingId;
        try (var image = getClass().getResourceAsStream("/static/icons/icon-192.png")) {
            assertNotNull(image);
            mvc.perform(multipart(listing + "/photos").file("photo", image.readAllBytes())
                    .session(farmer).with(csrf())).andExpect(status().isNoContent());
        }
        entities.flush();
        entities.clear();
        mvc.perform(get("/api/listings").param("produceName", crop))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].photoUrl").value(listing + "/photo"));
        mvc.perform(get(listing + "/photo")).andExpect(status().isOk())
                .andExpect(content().contentType(IMAGE_JPEG));

        var order = send(buyer, "/api/orders", Map.of("listingId", Long.valueOf(listingId), "quantityKg", 3))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.totalAmount").value(75.0));
        String id = field(order, "id");
        String actions = "/api/orders/" + id;
        mvc.perform(get(listing)).andExpect(jsonPath("$.availableQuantityKg").value(7.0));
        send(farmer, actions + "/accept", Map.of()).andExpect(status().isNoContent());
        send(farmer, actions + "/pickup", Map.of("pickupAt", Instant.now().plusSeconds(86400).toString(),
                "pickupInstructions", "Meet by the farm gate")).andExpect(status().isNoContent());
        String code = field(send(buyer, actions + "/pickup-code", Map.of()).andExpect(status().isOk()), "code");
        send(farmer, actions + "/confirm-pickup", Map.of("code", code)).andExpect(status().isNoContent());
        entities.flush();
        entities.clear();
        mvc.perform(get("/api/me/orders/" + id).session(buyer))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));
        send(buyer, actions + "/review", Map.of("rating", 5, "comment", "Fresh tomatoes"))
                .andExpect(status().isCreated());
        mvc.perform(get(listing + "/reviews")).andExpect(status().isOk())
                .andExpect(jsonPath("$.reviewCount").value(1));
    }

    private MockHttpSession registerAndLogin(String name) throws Exception {
        String email = UUID.randomUUID() + "@example.test";
        String password = UUID.randomUUID().toString();
        String[] code = new String[1];
        doAnswer(call -> {
            var match = Pattern.compile("code is: ([0-9]{6})").matcher(call.<String>getArgument(3));
            assertTrue(match.find());
            code[0] = match.group(1);
            return null;
        }).when(mail).send(anyString(), eq(email), anyString(), anyString());

        var session = new MockHttpSession();
        var start = send(session, "/api/auth/verification/start", Map.of("email", email))
                .andExpect(status().isAccepted());
        send(session, "/api/auth/register", Map.of("displayName", name, "email", email, "password", password,
                "challengeId", field(start, "challengeId"), "code", code[0])).andExpect(status().isCreated());
        mvc.perform(post("/login").session(session).with(csrf()).param("username", email)
                .param("password", password)).andExpect(authenticated().withUsername(email));
        return session;
    }

    private ResultActions send(MockHttpSession session, String path, Map<String, ?> payload) throws Exception {
        return mvc.perform(post(path).session(session).with(csrf()).contentType(APPLICATION_JSON)
                .content(json.writeValueAsBytes(payload)));
    }

    private String field(ResultActions result, String name) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsByteArray()).required(name).asString();
    }
}
