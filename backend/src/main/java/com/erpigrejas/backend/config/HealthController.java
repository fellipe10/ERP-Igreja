package com.erpigrejas.backend.config;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.TreeMap;

@RestController
@RequestMapping("/api")
public class HealthController {
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        final Map<String, String> status = new TreeMap<>();
        status.put("status", "UP");
        status.put("service", "erp-igrejas");
        status.put("version", "1.0.0-etapa1");
        return ResponseEntity.ok(status);
    }
}