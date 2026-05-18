package com.erpigrejas.backend.config;

import org.springframework.jdbc.datasource.DelegatingDataSource;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

public class TenantAwareDataSource extends DelegatingDataSource {
    
    public TenantAwareDataSource(DataSource targetDataSource) {
        super(targetDataSource);
    }
    
    @Override
    public Connection getConnection() throws SQLException {
        Connection connection = super.getConnection();
        applyTenantSchema(connection);
        return connection;
    }

    @Override
    public Connection getConnection(String username, String password) throws SQLException {
        Connection connection = super.getConnection(username, password);
        applyTenantSchema(connection);
        return connection;
    }

    // Impede que frameworks (Hibernate, Hikari) façam unwrap e bypassem este wrapper
    @Override
    public <T> T unwrap(Class<T> iface) throws java.sql.SQLException {
        if (iface.isAssignableFrom(getClass())) {
            return iface.cast(this);
        }
        throw new java.sql.SQLException(
                "TenantAwareDataSource não pode ser desembrulhado como " + iface.getName());
    }

    @Override
    public boolean isWrapperFor(Class<?> iface) throws java.sql.SQLException {
        return iface.isAssignableFrom(getClass());
    }

    private void applyTenantSchema(Connection connection) throws SQLException {
        String schema = TenantContext.getTenant();
        String searchPath = (schema != null && !schema.isBlank())
                            ? schema + ", public" : "public";
        System.err.println("[TenantAwareDataSource] thread=" + Thread.currentThread().getName()
                + " | tenant=" + schema + " | searchPath=" + searchPath);
        try (java.sql.Statement stmt = connection.createStatement()) {
            stmt.execute("SET search_path TO " + searchPath);
        }
    }
}