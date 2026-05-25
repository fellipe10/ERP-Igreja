package com.erpigrejas.backend.config;

import lombok.RequiredArgsConstructor;
import org.hibernate.engine.jdbc.connections.spi.MultiTenantConnectionProvider;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Statement;

@Component
@RequiredArgsConstructor
public class SchemaMultiTenantConnectionProvider implements MultiTenantConnectionProvider<String> {

    private final DataSource dataSource;

    private void applySearchPath(final Connection connection) throws SQLException {
        final String schema = TenantContext.getTenant();
        final String searchPath = (schema != null && !schema.isBlank() && !"public".equals(schema))
                ? schema + ", public" : "public";
        try (Statement stmt = connection.createStatement()) {
            stmt.execute("SET search_path TO " + searchPath);
        }
    }

    @Override
    public Connection getAnyConnection() throws SQLException {
        final Connection connection = dataSource.getConnection();
        applySearchPath(connection);
        return connection;
    }

    @Override
    public void releaseAnyConnection(final Connection connection) throws SQLException {
        try (Statement stmt = connection.createStatement()) {
            stmt.execute("SET search_path TO public");
        }
        connection.close();
    }

    @Override
    public Connection getConnection(final String schema) throws SQLException {
        final Connection connection = dataSource.getConnection();
        final String searchPath = (schema != null && !schema.isBlank() && !"public".equals(schema))
                            ? schema + ", public" : "public";
        try (Statement stmt = connection.createStatement()) {
            stmt.execute("SET search_path TO " + searchPath);
        }
        return connection;
    }

    @Override
    public void releaseConnection(final String schema, final Connection connection) throws SQLException {
        try (Statement stmt = connection.createStatement()) {
            stmt.execute("SET search_path TO public");
        }
        connection.close();
    }

    @Override
    public boolean supportsAggressiveRelease() {
        return false;
    }

    @Override
    public boolean isUnwrappableAs(final Class<?> unwrapType) {
        return false;
    }

    @Override
    public <T> T unwrap(final Class<T> unwrapType) {
        return null;
    }
}
