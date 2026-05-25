package com.erpigrejas.backend.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.datasource.DelegatingDataSource;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

@Slf4j
public class TenantAwareDataSource extends DelegatingDataSource {

    public TenantAwareDataSource(final DataSource targetDataSource) {
        super(targetDataSource);
    }

    @Override
    public Connection getConnection() throws SQLException {
        final Connection connection = super.getConnection();
        applyTenantSchema(connection);
        return connection;
    }

    @Override
    public Connection getConnection(final String username, final String password) throws SQLException {
        final Connection connection = super.getConnection(username, password);
        applyTenantSchema(connection);
        return connection;
    }

    // Impede que frameworks (Hibernate, Hikari) façam unwrap e bypassem este wrapper
    @Override
    public <T> T unwrap(final Class<T> iface) throws java.sql.SQLException {
        if (iface.isAssignableFrom(getClass())) {
            return iface.cast(this);
        }
        throw new java.sql.SQLException(
                "TenantAwareDataSource não pode ser desembrulhado como " + iface.getName());
    }

    @Override
    public boolean isWrapperFor(final Class<?> iface) throws java.sql.SQLException {
        return iface.isAssignableFrom(getClass());
    }

    private void applyTenantSchema(final Connection connection) throws SQLException {
        final String schema = TenantContext.getTenant();
        final String searchPath = (schema != null && !schema.isBlank())
                            ? schema + ", public" : "public";
        log.debug("[TenantAwareDataSource] thread={} | tenant={} | searchPath={}",
                Thread.currentThread().getName(), schema, searchPath);
        try (java.sql.Statement stmt = connection.createStatement()) {
            stmt.execute("SET search_path TO " + searchPath);
        }
    }
}
