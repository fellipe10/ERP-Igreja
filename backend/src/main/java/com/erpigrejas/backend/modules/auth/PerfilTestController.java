package com.erpigrejas.backend.modules.auth;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/test")
public class PerfilTestController {
    
    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<?> adminOnly() {
        return ResponseEntity.ok(Map.of("msg", "Acesso admin OK"));
    }
    
    @GetMapping("/pastor")
    @PreAuthorize("hasAnyRole('ADMIN', 'PASTOR', 'SUPER_ADMIN')")
    public ResponseEntity<?> pastorOuAdmin() {
        return ResponseEntity.ok(Map.of("msg", "Acesso pastor/admin OK"));
    }
    
    @GetMapping("/autenticado")
    public ResponseEntity<?> qualquerAutenticado() {
        return ResponseEntity.ok(Map.of("msg", "Voce esta autenticado"));
    }
}