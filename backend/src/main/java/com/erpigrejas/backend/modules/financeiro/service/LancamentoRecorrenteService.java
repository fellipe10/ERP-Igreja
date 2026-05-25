package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.LancamentoRecorrenteDTO;
import com.erpigrejas.backend.modules.financeiro.dto.LancamentoResponseDTO;
import com.erpigrejas.backend.modules.financeiro.entity.*;
import com.erpigrejas.backend.modules.financeiro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LancamentoRecorrenteService {

    private final LancamentoRecorrenteRepository recorrenteRepository;
    private final CategoriaFinanceiraRepository  categoriaRepository;
    private final CentroCustoRepository          centroCustoRepository;
    private final LancamentoFinanceiroRepository  lancamentoRepository;
    private final SequenciaReciboRepository      sequenciaReciboRepository;
    private final PeriodoFinanceiroService        periodoService;
    private final LancamentoFinanceiroService     lancamentoService;

    // ── Consultas ─────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<LancamentoRecorrenteDTO> listarTodos() {
        return recorrenteRepository.findAllByOrderByAtivoDescDescricaoAsc()
                .stream().map(this::toDTO).toList();
    }

    // ── CRUD ──────────────────────────────────────────────────────────────────

    @Transactional
    public LancamentoRecorrenteDTO criar(final LancamentoRecorrenteDTO dto, final String criadoPor) {
        final LancamentoRecorrente r = new LancamentoRecorrente();
        preencherCampos(r, dto);
        r.setCriadoPor(criadoPor);
        return toDTO(recorrenteRepository.save(r));
    }

    @Transactional
    public LancamentoRecorrenteDTO atualizar(final Long id, final LancamentoRecorrenteDTO dto) {
        final LancamentoRecorrente r = findOrThrow(id);
        preencherCampos(r, dto);
        return toDTO(recorrenteRepository.save(r));
    }

    @Transactional
    public void desativar(final Long id) {
        final LancamentoRecorrente r = findOrThrow(id);
        r.setAtivo(false);
        recorrenteRepository.save(r);
    }

    // ── Geração mensal ────────────────────────────────────────────────────────

    /**
     * Gera lançamentos financeiros para todos os recorrentes ativos na competência informada.
     * Retorna a lista dos lançamentos criados.
     */
    @Transactional
    public List<LancamentoResponseDTO> gerarParaCompetencia(final String competencia, final String usuario) {
        periodoService.assertAberto(competencia);

        final YearMonth ym = YearMonth.parse(competencia, DateTimeFormatter.ofPattern("yyyy-MM"));
        final List<LancamentoRecorrente> ativos = recorrenteRepository.findByAtivoTrueOrderByDescricao();

        final List<LancamentoResponseDTO> gerados = new ArrayList<>();

        for (final LancamentoRecorrente r : ativos) {
            // Ajusta o dia para o último dia do mês quando dia_vencimento > dias do mês
            final int dia = Math.min(r.getDiaVencimento(), ym.lengthOfMonth());
            final LocalDate dataLancamento = ym.atDay(dia);

            final LancamentoFinanceiro lf = LancamentoFinanceiro.builder()
                    .descricao(r.getDescricao() + " (recorrente)")
                    .valor(r.getValor())
                    .tipo(r.getTipo())
                    .dataLancamento(dataLancamento)
                    .competencia(competencia)
                    .categoria(r.getCategoria())
                    .centroCusto(r.getCentroCusto())
                    .formaPagamento(r.getFormaPagamento())
                    .tipoDocumento(r.getTipoDocumento())
                    .status(StatusLancamento.PENDENTE)
                    .observacoes(r.getObservacoes())
                    .criadoPor(usuario)
                    .numeroRecibo(lancamentoService.gerarNumeroReciboSequencial())
                    .build();

            gerados.add(toResponseDTO(lancamentoRepository.save(lf)));
        }

        return gerados;
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private void preencherCampos(final LancamentoRecorrente r, final LancamentoRecorrenteDTO dto) {
        r.setDescricao(dto.getDescricao());
        r.setValor(dto.getValor());
        r.setTipo(dto.getTipo());
        r.setDiaVencimento(dto.getDiaVencimento() != null ? dto.getDiaVencimento() : 1);
        r.setFormaPagamento(dto.getFormaPagamento() != null ? dto.getFormaPagamento() : FormaPagamento.DINHEIRO);
        r.setTipoDocumento(dto.getTipoDocumento() != null ? dto.getTipoDocumento() : TipoDocumento.SEM_DOCUMENTO);
        r.setObservacoes(dto.getObservacoes());
        r.setMembroId(dto.getMembroId());
        r.setAtivo(dto.getAtivo() != null ? dto.getAtivo() : true);

        final CategoriaFinanceira cat = categoriaRepository.findById(dto.getCategoriaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Categoria não encontrada: " + dto.getCategoriaId()));
        r.setCategoria(cat);

        if (dto.getCentroCustoId() != null) {
            final CentroCusto cc = centroCustoRepository.findById(dto.getCentroCustoId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Centro de custo não encontrado: " + dto.getCentroCustoId()));
            r.setCentroCusto(cc);
        } else {
            r.setCentroCusto(null);
        }
    }

    private LancamentoRecorrente findOrThrow(final Long id) {
        return recorrenteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Lançamento recorrente não encontrado: " + id));
    }

    private LancamentoRecorrenteDTO toDTO(final LancamentoRecorrente r) {
        final LancamentoRecorrenteDTO dto = new LancamentoRecorrenteDTO();
        dto.setId(r.getId());
        dto.setDescricao(r.getDescricao());
        dto.setValor(r.getValor());
        dto.setTipo(r.getTipo());
        dto.setDiaVencimento(r.getDiaVencimento());
        dto.setCategoriaId(r.getCategoria().getId());
        dto.setCategoriaNome(r.getCategoria().getNome());
        if (r.getCentroCusto() != null) {
            dto.setCentroCustoId(r.getCentroCusto().getId());
            dto.setCentroCustoNome(r.getCentroCusto().getNome());
        }
        dto.setMembroId(r.getMembroId());
        dto.setFormaPagamento(r.getFormaPagamento());
        dto.setTipoDocumento(r.getTipoDocumento());
        dto.setObservacoes(r.getObservacoes());
        dto.setAtivo(r.getAtivo());
        dto.setCriadoPor(r.getCriadoPor());
        dto.setCriadoEm(r.getCriadoEm());
        return dto;
    }

    private LancamentoResponseDTO toResponseDTO(final LancamentoFinanceiro l) {
        final LancamentoResponseDTO dto = new LancamentoResponseDTO();
        dto.setId(l.getId());
        dto.setTipo(l.getTipo());
        dto.setDescricao(l.getDescricao());
        dto.setValor(l.getValor());
        dto.setDataLancamento(l.getDataLancamento());
        dto.setCompetencia(l.getCompetencia());
        dto.setCategoriaId(l.getCategoria().getId());
        dto.setCategoriaNome(l.getCategoria().getNome());
        if (l.getCentroCusto() != null) {
            dto.setCentroCustoId(l.getCentroCusto().getId());
            dto.setCentroCustoNome(l.getCentroCusto().getNome());
        }
        dto.setFormaPagamento(l.getFormaPagamento());
        dto.setStatus(l.getStatus());
        dto.setNumeroRecibo(l.getNumeroRecibo());
        dto.setTipoDocumento(l.getTipoDocumento());
        dto.setCriadoPor(l.getCriadoPor());
        dto.setCriadoEm(l.getCriadoEm());
        return dto;
    }
}
