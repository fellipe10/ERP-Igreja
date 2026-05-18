package com.erpigrejas.backend.config;

import org.hibernate.context.spi.CurrentTenantIdentifierResolver;
import org.springframework.stereotype.Component;

@Component
public class TenantIdentifierResolver implements CurrentTenantIdentifierResolver<String> {
    
    private static final String DEFAULT_SCHEMA = "public";
    
    @Override
    public String resolveCurrentTenantIdentifier() {
        String schema = TenantContext.getTenant();
        return (schema != null && !schema.isBlank()) ? schema : DEFAULT_SCHEMA;
    }
    
    @Override
    public boolean validateExistingCurrentSessions() {
        return false;
    }
}