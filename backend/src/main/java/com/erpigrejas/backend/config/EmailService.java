package com.erpigrejas.backend.config;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String from;

    @Value("${app.base-url}")
    private String baseUrl;

    /**
     * Envia o e-mail de redefinição de senha de forma assíncrona.
     *
     * @param para       E-mail do destinatário
     * @param nome       Nome do usuário (para personalizar a saudação)
     * @param token      Token de reset gerado
     * @param tenantSlug Slug da igreja (subdomínio), usado para montar o link correto
     */
    @Async
    public void enviarEmailRedefinicaoSenha(String para, String nome, String token, String tenantSlug) {
        try {
            String link = baseUrl.replace("localhost", tenantSlug + ".localhost")
                + "/redefinir-senha?token=" + token;

            // Em produção o link será: https://{slug}.erpigrejas.com/redefinir-senha?token={token}
            // Se APP_BASE_URL já contiver o subdomínio, o replace acima não altera nada.

            String html = """
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px">
                  <div style="background:#4338ca;padding:20px 24px;border-radius:8px 8px 0 0">
                    <h1 style="color:#fff;margin:0;font-size:20px">⛪ ERP Igrejas</h1>
                  </div>
                  <div style="border:1px solid #e5e7eb;border-top:none;padding:32px 24px;border-radius:0 0 8px 8px">
                    <p style="font-size:16px;color:#111827">Olá, <strong>%s</strong>!</p>
                    <p style="color:#374151">
                      Recebemos uma solicitação para redefinir a senha da sua conta.
                      Clique no botão abaixo para criar uma nova senha:
                    </p>
                    <div style="text-align:center;margin:32px 0">
                      <a href="%s"
                         style="background:#4338ca;color:#fff;padding:12px 28px;border-radius:6px;
                                text-decoration:none;font-weight:bold;font-size:15px;display:inline-block">
                        Redefinir minha senha
                      </a>
                    </div>
                    <p style="color:#6b7280;font-size:13px">
                      Este link é válido por <strong>1 hora</strong>. Se você não solicitou a
                      redefinição de senha, pode ignorar este e-mail com segurança.
                    </p>
                    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
                    <p style="color:#9ca3af;font-size:12px;margin:0">
                      Se o botão não funcionar, copie e cole este link no seu navegador:<br>
                      <a href="%s" style="color:#4338ca;word-break:break-all">%s</a>
                    </p>
                  </div>
                </div>
                """.formatted(nome, link, link, link);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(from, "ERP Igrejas");
            helper.setTo(para);
            helper.setSubject("Redefinição de senha — ERP Igrejas");
            helper.setText(html, true);

            mailSender.send(message);
            log.info("E-mail de redefinição de senha enviado para: {}", para);

        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            log.error("Falha ao enviar e-mail de redefinição para {}: {}", para, e.getMessage(), e);
        }
    }
}
