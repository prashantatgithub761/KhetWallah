package com.prashant.KhetWallah.user;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminAccountBootstrapTest {
    private static final String EMAIL = "admin@example.test";
    private static final String PASSWORD = "Test bootstrap password";
    private final AppUserRepository users = mock(AppUserRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);
    private final AdminAccountBootstrap bootstrap = new AdminAccountBootstrap(users, encoder, EMAIL, PASSWORD);

    @Test
    void collisionKeepsMarketplaceRunningWithoutChangingTheRegularAccount() {
        AppUser regular = new AppUser("Farmer", EMAIL, "original");
        when(users.findByEmail(EMAIL)).thenReturn(Optional.of(regular));
        bootstrap.run(null);
        assertEquals(UserRole.USER, regular.getRole());
        assertEquals("original", regular.getPasswordHash());
        assertEquals(0, regular.getAuthVersion());
        verifyNoInteractions(encoder);
        verify(users, never()).saveAndFlush(any());
    }

    @Test
    void unusedAddressStillCreatesAnAdmin() {
        when(encoder.encode(PASSWORD)).thenReturn("encoded");
        bootstrap.run(null);
        verify(users).saveAndFlush(argThat(user -> user.getRole() == UserRole.ADMIN
                && user.getEmail().equals(EMAIL) && user.getPasswordHash().equals("encoded")));
    }

    @Test
    void existingAdminStillGetsPasswordRotation() {
        AppUser admin = new AppUser("Admin", EMAIL, "old");
        admin.makeAdmin();
        when(users.findByEmail(EMAIL)).thenReturn(Optional.of(admin));
        when(encoder.encode(PASSWORD)).thenReturn("new");
        bootstrap.run(null);
        assertEquals("new", admin.getPasswordHash());
        assertEquals(1, admin.getAuthVersion());
    }

    @Test
    void incompleteConfigurationStillStopsStartup() {
        var incomplete = new AdminAccountBootstrap(users, encoder, EMAIL, "");
        assertThrows(IllegalStateException.class, () -> incomplete.run(null));
        verifyNoInteractions(users, encoder);
    }
}
