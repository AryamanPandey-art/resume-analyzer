package com.aryaman.resume_analyzer.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    // 256-bit Base64-encoded secret key
    @org.springframework.beans.factory.annotation.Value("${app.jwt.secret:}")
    private String secretString;

    @org.springframework.beans.factory.annotation.Value("${spring.profiles.active:}")
    private String activeProfile;

    private static final String DEV_FALLBACK_SECRET = "ZHVtbXktc2VjcmV0LWtleS1mb3ItbG9jYWwtZGV2ZWxvcG1lbnQtbmVlZHMtdG8tYmUtbG9uZy1lbm91Z2g=";

    @jakarta.annotation.PostConstruct
    public void validateSecret() {
        boolean isProduction = activeProfile != null && activeProfile.contains("prod");
        if (isProduction) {
            if (secretString == null || secretString.trim().isEmpty() || secretString.equals(DEV_FALLBACK_SECRET)) {
                throw new IllegalStateException("CRITICAL SECURITY ERROR: APP_JWT_SECRET environment variable must be explicitly defined in production and cannot use a fallback secret.");
            }
        } else {
            if (secretString == null || secretString.trim().isEmpty()) {
                secretString = DEV_FALLBACK_SECRET;
            }
        }
    }

    private SecretKey getSigningKey() {
        String effectiveSecret = (secretString != null && !secretString.trim().isEmpty()) ? secretString : DEV_FALLBACK_SECRET;
        byte[] keyBytes = Decoders.BASE64.decode(effectiveSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }

    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return Jwts.builder()
                .claims(extraClaims)
                .subject(userDetails.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                // Token valid for 24 hours
                .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 24))
                .signWith(getSigningKey(), Jwts.SIG.HS256)
                .compact();
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
