package com.erpigrejas.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Habilita o suporte a métodos assíncronos (@Async) na aplicação.
 * Usado principalmente pelo EmailService para enviar e-mails sem bloquear a thread da requisição.
 */
@Configuration
@EnableAsync
public class AsyncConfig {
}
