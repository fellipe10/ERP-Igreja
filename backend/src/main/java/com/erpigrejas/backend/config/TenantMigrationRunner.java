package com.erpigrejas.backend.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.flywaydb.core.Flyway;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;

import javax.sql.DataSource;
import java.util.List;

/**
 * Roda as migrations de tenant em TODOS os schemas existentes ao iniciar o app.
 * Isso garante que novas migrations sejam aplicadas automaticamente em tenants
 * já criados, sem precisar recriar o tenant manualmente.
 *
 * Também garante as permissões do usuário da aplicação após cada migração,
 * igual ao TenantProvisioningService faz ao criar um tenant novo.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class TenantMigrationRunner implements ApplicationRunner {

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    @Value("${spring.datasource.username}")
    private String dbUsername;

    @Override
    public void run(ApplicationArguments args) {
        log.info("=== TenantMigrationRunner: verificando schemas de tenant ===");

        List<String> schemas;
        try {
            schemas = jdbcTemplate.queryForList(
                "SELECT schema_name FROM public.tenants",
                String.class
            );
        } catch (Exception e) {
            log.warn("Tabela public.tenants não encontrada — pulando migração de tenants. {}", e.getMessage());
            return;
        }

        if (schemas.isEmpty()) {
            log.info("Nenhum tenant encontrado. Nada a migrar.");
            return;
        }

        for (String schema : schemas) {
            try {
                log.info("Migrando schema: {}", schema);

                // Tenta garantir permissão de CREATE no schema ANTES do Flyway, para que
                // ele consiga criar a tabela de histórico. Se falhar (schema de outro dono),
                // loga aviso mas continua — o Flyway pode já ter as permissões necessárias.
                try {
                    jdbcTemplate.execute("GRANT USAGE, CREATE ON SCHEMA " + schema + " TO " + dbUsername);
                    log.debug("Permissão USAGE, CREATE garantida no schema {} antes do Flyway.", schema);
                } catch (Exception grantEx) {
                    log.warn("Não foi possível garantir permissões antes do Flyway no schema {} " +
                             "(schema pode ser de outro dono — rode manualmente: " +
                             "GRANT ALL ON SCHEMA {} TO {}). Detalhes: {}",
                             schema, schema, dbUsername, grantEx.getMessage());
                }

                Flyway flyway = Flyway.configure()
                    .dataSource(dataSource)
                    .schemas(schema)
                    .locations("classpath:db/tenant-migration")
                    .baselineOnMigrate(true)
                    .load();
                flyway.migrate();

                // Garante permissões completas após a migração (novas tabelas/sequências)
                jdbcTemplate.execute("GRANT USAGE ON SCHEMA " + schema + " TO " + dbUsername);
                jdbcTemplate.execute("GRANT ALL ON ALL TABLES IN SCHEMA " + schema + " TO " + dbUsername);
                jdbcTemplate.execute("GRANT ALL ON ALL SEQUENCES IN SCHEMA " + schema + " TO " + dbUsername);

                log.info("Schema {} migrado e permissões concedidas com sucesso.", schema);
            } catch (Exception e) {
                log.error("Erro ao migrar schema {}: {}", schema, e.getMessage(), e);
            }
        }

        log.info("=== TenantMigrationRunner: concluído ===");
    }
}
