package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.AnexoDTO;
import com.erpigrejas.backend.modules.financeiro.entity.AnexoLancamento;
import com.erpigrejas.backend.modules.financeiro.repository.AnexoLancamentoRepository;
import com.erpigrejas.backend.modules.financeiro.repository.LancamentoFinanceiroRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnexoLancamentoService {

    private static final long TAMANHO_MAXIMO = 5L * 1024 * 1024; // 5 MB
    private static final List<String> TIPOS_PERMITIDOS = List.of(
            "image/jpeg", "image/png", "image/gif", "image/webp",
            "application/pdf"
    );

    private final AnexoLancamentoRepository anexoRepository;
    private final LancamentoFinanceiroRepository lancamentoRepository;

    @Transactional(readOnly = true)
    public List<AnexoDTO> listarPorLancamento(final Long lancamentoId) {
        return anexoRepository.findMetadataByLancamentoId(lancamentoId)
                .stream().map(this::toDTO).toList();
    }

    @Transactional
    public AnexoDTO upload(final Long lancamentoId, final MultipartFile file, final String usuario) throws IOException {
        // Valida existência do lançamento
        lancamentoRepository.findById(lancamentoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Lançamento não encontrado: " + lancamentoId));

        // Valida tamanho
        if (file.getSize() > TAMANHO_MAXIMO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Arquivo muito grande. Tamanho máximo: 5 MB.");
        }

        // Valida tipo de conteúdo
        final String contentType = file.getContentType() != null ? file.getContentType() : "";
        if (!TIPOS_PERMITIDOS.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tipo de arquivo não permitido. Use PDF, JPG, PNG ou GIF.");
        }

        final AnexoLancamento anexo = AnexoLancamento.builder()
                .lancamentoId(lancamentoId)
                .nomeArquivo(file.getOriginalFilename())
                .contentType(contentType)
                .dados(file.getBytes())
                .tamanho(file.getSize())
                .uploadPor(usuario)
                .uploadEm(LocalDateTime.now())
                .build();

        return toDTO(anexoRepository.save(anexo));
    }

    @Transactional(readOnly = true)
    public AnexoLancamento download(final Long anexoId) {
        return anexoRepository.findById(anexoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Anexo não encontrado: " + anexoId));
    }

    @Transactional
    public void excluir(final Long anexoId) {
        if (!anexoRepository.existsById(anexoId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Anexo não encontrado: " + anexoId);
        }
        anexoRepository.deleteById(anexoId);
    }

    private AnexoDTO toDTO(final AnexoLancamento a) {
        return new AnexoDTO(
                a.getId(), a.getLancamentoId(), a.getNomeArquivo(),
                a.getContentType(), a.getTamanho(), a.getUploadPor(), a.getUploadEm()
        );
    }
}
