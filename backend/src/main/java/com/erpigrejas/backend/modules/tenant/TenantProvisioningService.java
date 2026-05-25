package com.erpigrejas.backend.modules.tenant;

import com.erpigrejas.backend.config.JwtUtil;
import com.erpigrejas.backend.modules.auth.dto.AuthResponse;
import com.erpigrejas.backend.modules.auth.entity.SuperAdmin;
import com.erpigrejas.backend.modules.auth.entity.repository.SuperAdminRepository;
import com.erpigrejas.backend.modules.tenant.dto.CreateTenantRequest;
import com.erpigrejas.backend.modules.tenant.dto.TenantResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.flywaydb.core.Flyway;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.sql.DataSource;
import java.security.SecureRandom;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class TenantProvisioningService {

    private static final String CHARS_SENHA = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    private static final int TAMANHO_SENHA = 12;

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;
    private final JwtUtil jwtUtil;
    private final SuperAdminRepository superAdminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${spring.datasource.username}")
    private String dbUsername;

    /** Ativa ou inativa uma igreja. */
    public TenantResponse toggleAtivo(final String slug) {
        final Map<String, Object> tenant = jdbcTemplate.queryForMap(
            "SELECT id, slug, name, schema_name, active FROM public.tenants WHERE slug = ?", slug
        );
        final boolean ativo = (Boolean) tenant.get("active");
        jdbcTemplate.update("UPDATE public.tenants SET active = ? WHERE slug = ?", !ativo, slug);

        return TenantResponse.builder()
            .id(((Number) tenant.get("id")).longValue())
            .slug((String) tenant.get("slug"))
            .name((String) tenant.get("name"))
            .schemaName((String) tenant.get("schema_name"))
            .active(!ativo)
            .build();
    }

    /** Exclui uma igreja após verificar a senha do super admin. Remove o schema do banco. */
    public void deletarTenant(final String slug, final String senha) {
        // Verifica senha do super admin logado
        final Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        final String email = auth.getName();
        final SuperAdmin superAdmin = superAdminRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Super admin não encontrado."));

        if (!passwordEncoder.matches(senha, superAdmin.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Senha incorreta.");
        }

        // Busca o schema da igreja
        final Map<String, Object> tenant = jdbcTemplate.queryForMap(
            "SELECT schema_name FROM public.tenants WHERE slug = ?", slug
        );
        final String schemaName = (String) tenant.get("schema_name");

        // Remove o schema inteiro (CASCADE remove todas as tabelas)
        jdbcTemplate.execute("DROP SCHEMA IF EXISTS " + schemaName + " CASCADE");

        // Remove o registro da tabela de tenants
        jdbcTemplate.update("DELETE FROM public.tenants WHERE slug = ?", slug);
    }

    /** Gera um token de acesso de ADMIN para o Super Admin acessar uma igreja. */
    public AuthResponse impersonate(final String slug) {
        // Busca o schema da igreja
        final Map<String, Object> tenant = jdbcTemplate.queryForMap(
            "SELECT schema_name, name FROM public.tenants WHERE slug = ? AND active = true", slug
        );
        final String schemaName = (String) tenant.get("schema_name");
        final String tenantName = (String) tenant.get("name");

        // Busca o admin padrão da igreja
        final Map<String, Object> admin = jdbcTemplate.queryForMap(
            "SELECT nome, email FROM " + schemaName + ".usuarios WHERE perfil = 'ADMIN' AND ativo = true LIMIT 1"
        );
        final String nome  = (String) admin.get("nome");
        final String email = (String) admin.get("email");

        // Gera token com permissão de ADMIN nessa igreja
        final String accessToken  = jwtUtil.generateToken(email, "ADMIN", schemaName);
        final String refreshToken = jwtUtil.generateRefreshToken(email);

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .email(email)
            .nome(nome + " [Super Admin]")
            .perfil("ADMIN")
            .tenant(tenantName)
            .build();
    }

    public List<TenantResponse> listTenants() {
        return jdbcTemplate.query(
            "SELECT id, slug, name, schema_name, active FROM public.tenants ORDER BY name",
            (rs, rowNum) -> TenantResponse.builder()
                .id(rs.getLong("id"))
                .slug(rs.getString("slug"))
                .name(rs.getString("name"))
                .schemaName(rs.getString("schema_name"))
                .active(rs.getBoolean("active"))
                .build()
        );
    }

    public TenantResponse createTenant(final CreateTenantRequest request) {
        final String slug = request.getSlug().toLowerCase().trim();
        final String schemaName = "tenant_" + slug.replace("-", "_");

        // Verifica unicidade do slug
        final Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM public.tenants WHERE slug = ?",
                Integer.class, slug);
        if (count != null && count > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Slug já em uso: " + slug);
        }

        // Roda as migrations Flyway no novo schema (cria o schema automaticamente)
        final Flyway flyway = Flyway.configure()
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

        final Long tenantId = jdbcTemplate.queryForObject(
                "SELECT id FROM public.tenants WHERE slug = ?", Long.class, slug);

        // Gera credenciais únicas para o admin da nova igreja e substitui o seed estático da V1
        final String adminEmail = "admin@" + slug + ".com";
        final String senhaPlain = gerarSenhaAleatoria();
        final String senhaHash  = passwordEncoder.encode(senhaPlain);

        jdbcTemplate.update(
            "UPDATE " + schemaName + ".usuarios " +
            "SET email = ?, senha = ?, nome = ? " +
            "WHERE id = (SELECT id FROM " + schemaName + ".usuarios WHERE perfil = 'ADMIN' ORDER BY id LIMIT 1)",
            adminEmail, senhaHash, "Admin " + request.getName()
        );

        return TenantResponse.builder()
                .id(tenantId)
                .slug(slug)
                .name(request.getName())
                .schemaName(schemaName)
                .active(true)
                .adminEmail(adminEmail)
                .adminSenhaInicial(senhaPlain)
                .build();
    }

    /** Gera uma senha aleatória de 12 caracteres (letras + dígitos). */
    private String gerarSenhaAleatoria() {
        final SecureRandom random = new SecureRandom();
        final StringBuilder sb = new StringBuilder(TAMANHO_SENHA);
        for (int i = 0; i < TAMANHO_SENHA; i++) {
            sb.append(CHARS_SENHA.charAt(random.nextInt(CHARS_SENHA.length())));
        }
        return sb.toString();
    }
}
