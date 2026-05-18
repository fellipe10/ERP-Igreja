package com.erpigrejas.backend.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class TenantInterceptor implements HandlerInterceptor {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {
        
        String path = request.getRequestURI();
        
        // Rotas públicas que não precisam de tenant
        if (path.startsWith("/api/super-admin") || path.startsWith("/api/health")) {
            TenantContext.clear();
            return true;
        }
        
        String tenantSlug = request.getHeader("X-Tenant-ID");
        
        if (tenantSlug == null || tenantSlug.isBlank()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Header X-Tenant-ID e obrigatorio\"}");
            return false;
        }
        
        // Busca o schema_name real no banco
        String schemaName = jdbcTemplate.query(
                "SELECT schema_name FROM public.tenants WHERE slug = ? AND active = true",
                rs -> rs.next() ? rs.getString("schema_name") : null,
                tenantSlug
                                              );
        
        if (schemaName == null) {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Tenant nao encontrado ou inativo\"}");
            return false;
        }
        
        TenantContext.setTenant(schemaName);
        return true;
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request,
                                HttpServletResponse response,
                                Object handler,
                                Exception ex) {
        TenantContext.clear();
    }
}