package com.erpigrejas.backend.modules.tenant.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TenantResponse {
    private Long id;
    private String slug;
    private String name;
    private String schemaName;
    private Boolean active;

    // Preenchido apenas na criação — credenciais do admin inicial da igreja
    private String adminEmail;
    private String adminSenhaInicial;
}
