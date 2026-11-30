package com.aryaman.resume_analyzer.security;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceSecurityTest {

    @Test
    void testProductionFailsWhenSecretMissing() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "activeProfile", "prod");
        ReflectionTestUtils.setField(jwtService, "secretString", "");

        IllegalStateException ex = assertThrows(IllegalStateException.class, jwtService::validateSecret);
        assertTrue(ex.getMessage().contains("CRITICAL SECURITY ERROR"));
    }

    @Test
    void testProductionFailsWhenFallbackSecretUsed() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "activeProfile", "prod");
        ReflectionTestUtils.setField(jwtService, "secretString", "ZHVtbXktc2VjcmV0LWtleS1mb3ItbG9jYWwtZGV2ZWxvcG1lbnQtbmVlZHMtdG8tYmUtbG9uZy1lbm91Z2g=");

        IllegalStateException ex = assertThrows(IllegalStateException.class, jwtService::validateSecret);
        assertTrue(ex.getMessage().contains("cannot use a fallback secret"));
    }

    @Test
    void testProductionPassesWithValidSecret() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "activeProfile", "prod");
        ReflectionTestUtils.setField(jwtService, "secretString", "bXktc3VwZXItc2VjdXJlLXByb2R1Y3Rpb24tand0LXNlY3JldC1rZXktMjAyNi0xMTMw");

        assertDoesNotThrow(jwtService::validateSecret);
    }

    @Test
    void testDevDefaultsToFallbackSecret() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "activeProfile", "dev");
        ReflectionTestUtils.setField(jwtService, "secretString", null);

        assertDoesNotThrow(jwtService::validateSecret);
        String secret = (String) ReflectionTestUtils.getField(jwtService, "secretString");
        assertNotNull(secret);
        assertFalse(secret.isEmpty());
    }
}
