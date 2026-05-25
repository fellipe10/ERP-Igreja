package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.*;
import com.erpigrejas.backend.modules.financeiro.entity.*;
import java.util.ArrayList;
import com.erpigrejas.backend.modules.financeiro.repository.CategoriaFinanceiraRepository;
import com.erpigrejas.backend.modules.financeiro.repository.CentroCustoRepository;
import com.erpigrejas.backend.modules.financeiro.repository.LancamentoFinanceiroRepository;
import com.erpigrejas.backend.modules.financeiro.repository.SequenciaReciboRepository;
import com.erpigrejas.backend.modules.membro.entity.Membro;
import com.erpigrejas.backend.modules.membro.repository.MembroRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LancamentoFinanceiroService {

    private final LancamentoFinanceiroRepository lancamentoRepository;
    private final CategoriaFinanceiraRepository  categoriaRepository;
    private final CentroCustoRepository          centroCustoRepository;
    private final MembroRepository               membroRepository;
    private final SequenciaReciboRepository      sequenciaReciboRepository;
    private final PeriodoFinanceiroService        periodoService;

    // ── Listagem ──────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<LancamentoResponseDTO> listar(
            final TipoLancamento tipo,
            final String competencia,
            final Long membroId,
            final Long categoriaId,
            final Long centroCustoId,
            final String status,
            final Pageable pageable) {
        return lancamentoRepository
                .buscarComFiltros(tipo, competencia, membroId, categoriaId, centroCustoId, status, pageable)
                .map(this::toResponseDTO);
    }

    @Transactional(readOnly = true)
    public LancamentoResponseDTO buscarPorId(final Long id) {
        return toResponseDTO(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<LancamentoResponseDTO> historicoMembro(final Long membroId) {
        return lancamentoRepository
                .findByMembroIdOrderByDataLancamentoDesc(membroId)
                .stream().map(this::toResponseDTO).toList();
    }

    // ── Criação e edição ──────────────────────────────────────────────────────

    @Transactional
    public LancamentoResponseDTO criar(final LancamentoRequestDTO dto, final String criadoPor) {
        final String competencia = resolverCompetencia(dto);
        periodoService.assertAberto(competencia);

        final LancamentoFinanceiro lancamento = new LancamentoFinanceiro();
        preencherCampos(lancamento, dto);
        lancamento.setCriadoPor(criadoPor);
        lancamento.setNumeroRecibo(gerarNumeroReciboSequencial());
        return toResponseDTO(lancamentoRepository.save(lancamento));
    }

    @Transactional
    public LancamentoResponseDTO atualizar(final Long id, final LancamentoRequestDTO dto, final String atualizadoPor) {
        final LancamentoFinanceiro lancamento = findOrThrow(id);

        if (lancamento.getStatus() == StatusLancamento.CANCELADO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Não é possível editar um lançamento cancelado.");
        }

        final String competencia = resolverCompetencia(dto);
        periodoService.assertAberto(competencia);
        // Valida também a competência original (não permite mover de período fechado)
        periodoService.assertAberto(lancamento.getCompetencia());

        preencherCampos(lancamento, dto);
        lancamento.setAtualizadoPor(atualizadoPor);
        return toResponseDTO(lancamentoRepository.save(lancamento));
    }

    @Transactional
    public LancamentoResponseDTO cancelar(final Long id, final String motivo, final String canceladoPor) {
        final LancamentoFinanceiro lancamento = findOrThrow(id);

        if (lancamento.getStatus() == StatusLancamento.CANCELADO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Lançamento já está cancelado.");
        }

        periodoService.assertAberto(lancamento.getCompetencia());

        lancamento.setStatus(StatusLancamento.CANCELADO);
        lancamento.setMotivoCancelamento(motivo);
        lancamento.setAtualizadoPor(canceladoPor);
        return toResponseDTO(lancamentoRepository.save(lancamento));
    }

    // ── Relatório mensal ──────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public RelatorioMensalDTO relatorioMensal(final String competencia) {
        final BigDecimal totalReceitas = lancamentoRepository
                .somarPorCompetenciaETipo(competencia, TipoLancamento.RECEITA);
        final BigDecimal totalDespesas = lancamentoRepository
                .somarPorCompetenciaETipo(competencia, TipoLancamento.DESPESA);
        final BigDecimal saldo = totalReceitas.subtract(totalDespesas);
        final BigDecimal saldoAcumulado = lancamentoRepository.calcularSaldoAte(LocalDate.now());

        final List<LancamentoFinanceiro> lancamentos = lancamentoRepository
                .buscarComFiltros(null, competencia, null, null, null, "CONFIRMADO", Pageable.unpaged())
                .getContent();

        return new RelatorioMensalDTO(
                competencia,
                totalReceitas,
                totalDespesas,
                saldo,
                saldoAcumulado,
                agruparPorCategoria(lancamentos, TipoLancamento.RECEITA),
                agruparPorCategoria(lancamentos, TipoLancamento.DESPESA),
                agruparPorCentroCusto(lancamentos)
        );
    }

    // ── Helpers internos ──────────────────────────────────────────────────────

    private String resolverCompetencia(final LancamentoRequestDTO dto) {
        return (dto.getCompetencia() != null && !dto.getCompetencia().isBlank())
                ? dto.getCompetencia()
                : dto.getDataLancamento().format(DateTimeFormatter.ofPattern("yyyy-MM"));
    }

    private void preencherCampos(final LancamentoFinanceiro l, final LancamentoRequestDTO dto) {
        l.setTipo(dto.getTipo());
        l.setDescricao(dto.getDescricao());
        l.setValor(dto.getValor());
        l.setDataLancamento(dto.getDataLancamento());
        l.setCompetencia(resolverCompetencia(dto));

        final CategoriaFinanceira categoria = categoriaRepository.findById(dto.getCategoriaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Categoria não encontrada: " + dto.getCategoriaId()));
        if (categoria.getTipo() != dto.getTipo()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tipo do lançamento (" + dto.getTipo() +
                    ") não corresponde ao tipo da categoria (" + categoria.getTipo() + ")");
        }
        l.setCategoria(categoria);

        if (dto.getMembroId() != null) {
            final Membro membro = membroRepository.findById(dto.getMembroId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Membro não encontrado: " + dto.getMembroId()));
            l.setMembro(membro);
        } else {
            l.setMembro(null);
        }

        if (dto.getCentroCustoId() != null) {
            final CentroCusto cc = centroCustoRepository.findById(dto.getCentroCustoId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Centro de custo não encontrado: " + dto.getCentroCustoId()));
            l.setCentroCusto(cc);
        } else {
            l.setCentroCusto(null);
        }

        l.setFormaPagamento(dto.getFormaPagamento() != null ? dto.getFormaPagamento() : FormaPagamento.DINHEIRO);
        l.setStatus(dto.getStatus() != null ? dto.getStatus() : StatusLancamento.CONFIRMADO);
        l.setTipoDocumento(dto.getTipoDocumento() != null ? dto.getTipoDocumento() : TipoDocumento.SEM_DOCUMENTO);
        l.setNumeroDocumento(dto.getNumeroDocumento());
        l.setObservacoes(dto.getObservacoes());
    }

    /**
     * Gera número de recibo sequencial no formato REC-YYYY-NNNNN.
     * Utiliza lock pessimista para garantir unicidade em ambiente concorrente.
     */
    @Transactional
    public String gerarNumeroReciboSequencial() {
        final int anoAtual = LocalDate.now().getYear();

        final SequenciaRecibo seq = sequenciaReciboRepository
                .findByAnoForUpdate(anoAtual)
                .orElse(SequenciaRecibo.builder().ano(anoAtual).ultimoNumero(0L).build());

        seq.setUltimoNumero(seq.getUltimoNumero() + 1);
        sequenciaReciboRepository.save(seq);

        return String.format("REC-%d-%05d", anoAtual, seq.getUltimoNumero());
    }

    private List<RelatorioMensalDTO.ItemCategoriaDTO> agruparPorCentroCusto(
            final List<LancamentoFinanceiro> lancamentos) {
        final Map<String, BigDecimal> agrupado = lancamentos.stream()
                .filter(l -> l.getCentroCusto() != null)
                .collect(Collectors.groupingBy(
                        l -> l.getCentroCusto().getNome(),
                        Collectors.reducing(BigDecimal.ZERO, LancamentoFinanceiro::getValor, BigDecimal::add)));
        return agrupado.entrySet().stream()
                .map(e -> new RelatorioMensalDTO.ItemCategoriaDTO(e.getKey(), e.getValue()))
                .sorted((a, b) -> b.getTotal().compareTo(a.getTotal()))
                .toList();
    }

    private List<RelatorioMensalDTO.ItemCategoriaDTO> agruparPorCategoria(
            final List<LancamentoFinanceiro> lancamentos, final TipoLancamento tipo) {
        final Map<String, BigDecimal> agrupado = lancamentos.stream()
                .filter(l -> l.getTipo() == tipo)
                .collect(Collectors.groupingBy(
                        l -> l.getCategoria().getNome(),
                        Collectors.reducing(BigDecimal.ZERO, LancamentoFinanceiro::getValor, BigDecimal::add)));
        return agrupado.entrySet().stream()
                .map(e -> new RelatorioMensalDTO.ItemCategoriaDTO(e.getKey(), e.getValue()))
                .sorted((a, b) -> b.getTotal().compareTo(a.getTotal()))
                .toList();
    }

    // ── Relatório anual ───────────────────────────────────────────────────────

    private static final String[] NOMES_MESES = {
        "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
        "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
    };

    @Transactional(readOnly = true)
    public RelatorioAnualDTO relatorioAnual(final int ano) {
        BigDecimal totalReceitas = BigDecimal.ZERO;
        BigDecimal totalDespesas = BigDecimal.ZERO;

        final List<RelatorioAnualDTO.ResumoMensalDTO> meses = new ArrayList<>();

        for (int mes = 1; mes <= 12; mes++) {
            final String competencia = String.format("%d-%02d", ano, mes);
            final BigDecimal receitas = lancamentoRepository
                    .somarPorCompetenciaETipo(competencia, TipoLancamento.RECEITA);
            final BigDecimal despesas = lancamentoRepository
                    .somarPorCompetenciaETipo(competencia, TipoLancamento.DESPESA);
            final BigDecimal saldo = receitas.subtract(despesas);

            totalReceitas = totalReceitas.add(receitas);
            totalDespesas = totalDespesas.add(despesas);

            meses.add(new RelatorioAnualDTO.ResumoMensalDTO(
                    competencia,
                    NOMES_MESES[mes - 1],
                    receitas,
                    despesas,
                    saldo
            ));
        }

        return new RelatorioAnualDTO(
                ano,
                totalReceitas,
                totalDespesas,
                totalReceitas.subtract(totalDespesas),
                meses
        );
    }

    private LancamentoFinanceiro findOrThrow(final Long id) {
        return lancamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Lançamento não encontrado: " + id));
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
        if (l.getMembro() != null) {
            dto.setMembroId(l.getMembro().getId());
            dto.setMembroNome(l.getMembro().getNome());
        }
        if (l.getCentroCusto() != null) {
            dto.setCentroCustoId(l.getCentroCusto().getId());
            dto.setCentroCustoNome(l.getCentroCusto().getNome());
        }
        dto.setFormaPagamento(l.getFormaPagamento());
        dto.setStatus(l.getStatus());
        dto.setNumeroRecibo(l.getNumeroRecibo());
        dto.setTipoDocumento(l.getTipoDocumento());
        dto.setNumeroDocumento(l.getNumeroDocumento());
        dto.setObservacoes(l.getObservacoes());
        dto.setMotivoCancelamento(l.getMotivoCancelamento());
        dto.setCriadoPor(l.getCriadoPor());
        dto.setAtualizadoPor(l.getAtualizadoPor());
        dto.setCriadoEm(l.getCriadoEm());
        dto.setAtualizadoEm(l.getAtualizadoEm());
        return dto;
    }
}
