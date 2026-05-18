package com.erpigrejas.backend.modules.tenant;

import com.erpigrejas.backend.modules.tenant.dto.CreateTenantRequest;
import com.erpigrejas.backend.modules.tenant.dto.TenantResponse;
import org.flywaydb.core.Flyway;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;

@Service
public class TenantProvisioningService {

    @Autowired
    private DataSource dataSource;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Value("${spring.datasource.username}")
    private String dbUsername;

    public TenantResponse createTenant(CreateTenantRequest request) {
        String slug = request.getSlug().toLowerCase().trim();
        String schemaName = "tenant_" + slug.replace("-", "_");

        // Verifica unicidade do slug
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.tenants WHERE slug = ?",
                Integer.class, slug);
        if (count != null && count > 0) {
            throw new RuntimeException("Slug já em uso: " + slug);
        }

        // Roda as migrations Flyway no novo schema (cria o schema automaticamente)
        Flyway flyway = Flyway.configure()
                .dataSource(dataSource)
                .schemas(schemaName)
                .locations("classpath:db/tenant-migration")
                .baselineOnMigrate(false)
                .load();
        flyway.migrate();

        // Garante permissões para o usuário da aplicação
        jdbcTemplate.execute("GRANT USAGE ON SCHEMA " + schemaName + " TO " + dbUsername);
        jdbcTemplate.execute("GRANT ALL ON ALL TABLES IN SCHEMA " + schemaName + " TO " + dbUsername);
        jdbcTemplate.execute("GRANT ALL ON ALL SEQUENCES IN SCHEMA " + schemaName + " TO " + dbUsername);

        // Insere o tenant na tabela pública
        jdbcTemplate.update(
                "INSERT INTO public.tenants (slug, name, schema_name) VALUES (?, ?, ?)",
                slug, request.getName(), schemaName);

        Long tenantId = jdbcTemplate.queryForObject(
                "SELECT id FROM public.tenants WHERE slug = ?", Long.class, slug);

        return TenantResponse.builder()
                .id(tenantId)
                .slug(slug)
                .name(request.getName())
                .schemaName(schemaName)
                .active(true)
                .build();
    }
}
