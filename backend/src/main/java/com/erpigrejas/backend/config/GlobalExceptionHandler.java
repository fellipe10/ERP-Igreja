package com.erpigrejas.backend.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Captura exceções lançadas pelos controllers e retorna JSON consistente.
 * Evita que o Spring devolva HTML de erro ou stack traces para o frontend.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // ── ResponseStatusException (ex: HttpStatus.UNAUTHORIZED, NOT_FOUND, CONFLICT) ──

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(final ResponseStatusException ex) {
        log.warn("ResponseStatusException: {} — {}", ex.getStatusCode(), ex.getReason());
        return buildResponse(ex.getStatusCode().value(), ex.getReason() != null ? ex.getReason() : ex.getMessage());
    }

    // ── Erros de validação (@Valid) ──

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(final MethodArgumentNotValidException ex) {
        final String mensagem = ex.getBindingResult().getFieldErrors().stream()
            .map(FieldError::getDefaultMessage)
            .collect(Collectors.joining("; "));
        log.warn("Validação falhou: {}", mensagem);
        return buildResponse(HttpStatus.BAD_REQUEST.value(), mensagem);
    }

    // ── 403 Forbidden (Spring Security) ──

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(final AccessDeniedException ex) {
        log.warn("Acesso negado: {}", ex.getMessage());
        return buildResponse(HttpStatus.FORBIDDEN.value(), "Você não tem permissão para acessar este recurso.");
    }

    // ── RuntimeException genérica (ex: slug já em uso, credenciais inválidas) ──

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntime(final RuntimeException ex) {
        log.error("RuntimeException não tratada: {}", ex.getMessage(), ex);
        return buildResponse(HttpStatus.BAD_REQUEST.value(), ex.getMessage());
    }

    // ── Qualquer outra exceção ──

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneric(final Exception ex) {
        log.error("Erro interno inesperado: {}", ex.getMessage(), ex);
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR.value(),
            "Erro interno no servidor. Tente novamente ou contate o suporte.");
    }

    // ── Helpers ──

    private ResponseEntity<Map<String, Object>> buildResponse(final int status, final String message) {
        final Map<String, Object> body = new HashMap<>();
        body.put("status", status);
        body.put("message", message);
        body.put("timestamp", LocalDateTime.now().toString());
        return ResponseEntity.status(status).body(body);
    }
}
