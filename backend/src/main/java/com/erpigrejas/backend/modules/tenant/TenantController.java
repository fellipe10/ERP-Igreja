package com.erpigrejas.backend.modules.tenant;

import com.erpigrejas.backend.modules.auth.dto.AuthResponse;
import com.erpigrejas.backend.modules.tenant.dto.CreateTenantRequest;
import com.erpigrejas.backend.modules.tenant.dto.TenantResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/super-admin/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantProvisioningService tenantProvisioningService;

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<TenantResponse> listTenants() {
        return tenantProvisioningService.listTenants();
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantResponse> createTenant(@Valid @RequestBody final CreateTenantRequest request) {
        return ResponseEntity.status(201).body(tenantProvisioningService.createTenant(request));
    }

    @PostMapping("/{slug}/impersonate")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AuthResponse> impersonate(@PathVariable final String slug) {
        return ResponseEntity.ok(tenantProvisioningService.impersonate(slug));
    }

    @PatchMapping("/{slug}/toggle-ativo")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantResponse> toggleAtivo(@PathVariable final String slug) {
        return ResponseEntity.ok(tenantProvisioningService.toggleAtivo(slug));
    }

    @DeleteMapping("/{slug}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deletarTenant(
            @PathVariable final String slug,
            @RequestBody final Map<String, String> body) {
        tenantProvisioningService.deletarTenant(slug, body.get("senha"));
        return ResponseEntity.noContent().build();
    }
}
