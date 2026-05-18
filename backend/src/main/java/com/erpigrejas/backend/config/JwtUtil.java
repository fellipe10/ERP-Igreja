package com.erpigrejas.backend.config;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {
    
    @Value("${jwt.secret:erp-igrejas-secret-key-must-be-at-least-256-bits-long-for-hs256}")
    private String secret;
    
    @Value("${jwt.expiration:86400000}") // 24 horas em ms
    private long expiration;
    
    @Value("${jwt.refresh-expiration:604800000}") // 7 dias em ms
    private long refreshExpiration;
    
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }
    
    // Gera token de acesso
    public String generateToken(String email, String perfil, String tenantSchema) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("perfil", perfil);
        claims.put("tenant", tenantSchema);
        return buildToken(claims, email, expiration);
    }
    
    // Gera refresh token
    public String generateRefreshToken(String email) {
        return buildToken(new HashMap<>(), email, refreshExpiration);
    }
    
    private String buildToken(Map<String, Object> claims, String subject, long expirationMs) {
        return Jwts.builder()
                   .setClaims(claims)
                   .setSubject(subject)
                   .setIssuedAt(new Date())
                   .setExpiration(new Date(System.currentTimeMillis() + expirationMs))
                   .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                   .compact();
    }
    
    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }
    
    public String extractPerfil(String token) {
        return (String) extractClaims(token).get("perfil");
    }
    
    public String extractTenant(String token) {
        return (String) extractClaims(token).get("tenant");
    }
    
    public boolean isTokenValid(String token) {
        try {
            extractClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
    
    public boolean isTokenExpired(String token) {
        return extractClaims(token).getExpiration().before(new Date());
    }
    
    private Claims extractClaims(String token) {
        return Jwts.parserBuilder()
                   .setSigningKey(getSigningKey())
                   .build()
                   .parseClaimsJws(token)
                   .getBody();
    }
}