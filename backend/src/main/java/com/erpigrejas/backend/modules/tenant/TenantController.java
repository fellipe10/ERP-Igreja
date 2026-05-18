package com.erpigrejas.backend.modules.tenant;

import com.erpigrejas.backend.modules.tenant.dto.CreateTenantRequest;
import com.erpigrejas.backend.modules.tenant.dto.TenantResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/super-admin/tenants")
public class TenantController {

    @Autowired
    private TenantProvisioningService tenantProvisioningService;

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantResponse> createTenant(@Valid @RequestBody CreateTenantRequest request) {
        return ResponseEntity.status(201).body(tenantProvisioningService.createTenant(request));
    }
}
