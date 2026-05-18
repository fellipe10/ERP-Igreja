package com.erpigrejas.backend.modules.auth;

import com.erpigrejas.backend.modules.auth.dto.AuthResponse;
import com.erpigrejas.backend.modules.auth.dto.LoginRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/super-admin/auth")
public class SuperAdminAuthController {
    
    @Autowired
    private AuthService authService;
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.loginSuperAdmin(request));
    }
}