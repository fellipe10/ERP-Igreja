import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type {
  LancamentoResponse,
  TipoLancamento,
  StatusLancamento,
  CategoriaFinanceira,
  CentroCusto,
} from '../types/financeiro.types';
import {
  STATUS_LANCAMENTO_LABELS,
  STATUS_LANCAMENTO_COLORS,
  FORMA_PAGAMENTO_LABELS,
  TIPO_DOCUMENTO_LABELS,
} from '../types/financeiro.types';

export default function LancamentoListPage() {
  const navigate = useNavigate();

  const [lancamentos, setLancamentos]       = useState<LancamentoResponse[]>([]);
  const [total, setTotal]                   = useState(0);
  const [page, setPage]                     = useState(0);
  const [totalPages, setTotalPages]         = useState(0);
  const [loading, setLoading]               = useState(false);
  const [erro, setErro]                     = useState('');
  const [categorias, setCategorias]         = useState<CategoriaFinanceira[]>([]);
  const [centrosCusto, setCentrosCusto]     = useState<CentroCusto[]>([]);

  // Filtros
  const mesAtual = new Date().toISOString().slice(0, 7);
  const [competencia, setCompetencia]       = useState(mesAtual);
  const [tipo, setTipo]                     = useState<TipoLancamento | ''>('');
  const [categoriaId, setCategoriaId]       = useState('');
  const [centroCustoId, setCentroCustoId]   = useState('');
  const [status, setStatus]                 = useState<StatusLancamento | ''>('');

  // Modal cancelamento
  const [modalCancelar, setModalCancelar]   = useState<number | null>(null);
  const [motivoCancelamento, setMotivoCancelamento] = useState('');
  const [cancelando, setCancelando]         = useState(false);

  const SIZE = 20;

  useEffect(() => {
    financeiroApi.listarCategorias().then(setCategorias).catch(() => {});
    financeiroApi.listarCentrosCusto().then(setCentrosCusto).catch(() => {});
  }, []);

  const carregar = useCallback(async (p = 0) => {
    setLoading(true);
    setErro('');
    try {
      const data = await financeiroApi.listar({
        competencia: competencia || undefined,
        tipo: tipo || undefined,
        categoriaId: categoriaId ? Number(categoriaId) : undefined,
        centroCustoId: centroCustoId ? Number(centroCustoId) : undefined,
        status: status || undefined,
        page: p,
        size: SIZE,
      });
      setLancamentos(data.content);
      setTotal(data.totalElements);
      setTotalPages(data.totalPages);
      setPage(p);
    } catch {
      setErro('Erro ao carregar lançamentos.');
    } finally {
      setLoading(false);
    }
  }, [competencia, tipo, categoriaId, centroCustoId, status]);

  useEffect(() => { carregar(0); }, []);

  function handleBuscar(e: React.FormEvent) {
    e.preventDefault();
    carregar(0);
  }

  async function handleCancelar() {
    if (!modalCancelar || !motivoCancelamento.trim()) return;
    setCancelando(true);
    try {
      await financeiroApi.cancelar(modalCancelar, motivoCancelamento);
      setModalCancelar(null);
      setMotivoCancelamento('');
      carregar(page);
    } catch {
      alert('Erro ao cancelar lançamento.');
    } finally {
      setCancelando(false);
    }
  }

  function formatarValor(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#111827' }}>Lançamentos</h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 14 }}>
            {total} {total === 1 ? 'lançamento encontrado' : 'lançamentos encontrados'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/financeiro/relatorio')} style={btnSecondary}>
            📊 Relatório Mensal
          </button>
          <button onClick={() => navigate('/financeiro/novo')} style={btnPrimary}>
            + Novo Lançamento
          </button>
        </div>
      </div>

      {/* Filtros */}
      <form onSubmit={handleBuscar} style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle}>Competência</label>
          <input
            type="month"
            value={competencia}
            onChange={e => setCompetencia(e.target.value)}
            style={{ ...inputStyle, width: 160 }}
          />
        </div>
        <div>
          <label style={labelStyle}>Tipo</label>
          <select
            value={tipo}
            onChange={e => setTipo(e.target.value as TipoLancamento | '')}
            style={{ ...inputStyle, width: 140 }}
          >
            <option value="">Todos</option>
            <option value="RECEITA">Receita</option>
            <option value="DESPESA">Despesa</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Categoria</label>
          <select
            value={categoriaId}
            onChange={e => setCategoriaId(e.target.value)}
            style={{ ...inputStyle, width: 180 }}
          >
            <option value="">Todas</option>
            {categorias.map(c => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Centro de Custo</label>
          <select
            value={centroCustoId}
            onChange={e => setCentroCustoId(e.target.value)}
            style={{ ...inputStyle, width: 160 }}
          >
            <option value="">Todos</option>
            {centrosCusto.map(cc => (
              <option key={cc.id} value={cc.id}>{cc.nome}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Status</label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value as StatusLancamento | '')}
            style={{ ...inputStyle, width: 140 }}
          >
            <option value="">Todos</option>
            <option value="CONFIRMADO">Confirmado</option>
            <option value="PENDENTE">Pendente</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
        </div>
        <button type="submit" style={btnPrimary}>Buscar</button>
        <button
          type="button"
          onClick={() => {
            setCompetencia(mesAtual);
            setTipo('');
            setCategoriaId('');
            setCentroCustoId('');
            setStatus('');
            setTimeout(() => carregar(0), 0);
          }}
          style={btnSecondary}
        >
          Limpar
        </button>
      </form>

      {erro && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          {erro}
        </div>
      )}

      {/* Tabela */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={th}>Data</th>
              <th style={th}>Descrição</th>
              <th style={th}>Categoria</th>
              <th style={th}>Forma</th>
              <th style={th}>Status</th>
              <th style={{ ...th, textAlign: 'right' }}>Valor</th>
              <th style={th}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>
                  Carregando...
                </td>
              </tr>
            ) : lancamentos.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>
                  Nenhum lançamento encontrado.
                </td>
              </tr>
            ) : (
              lancamentos.map(l => (
                <tr key={l.id} style={{ borderBottom: '1px solid #f3f4f6', opacity: l.status === 'CANCELADO' ? 0.5 : 1 }}>
                  <td style={td}>{new Date(l.dataLancamento + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                  <td style={td}>
                    <div style={{ fontWeight: 500 }}>{l.descricao}</div>
                    {l.membroNome && (
                      <div style={{ fontSize: 12, color: '#6b7280' }}>👤 {l.membroNome}</div>
                    )}
                    {l.centroCustoNome && (
                      <div style={{ fontSize: 12, color: '#6b7280' }}>🏷️ {l.centroCustoNome}</div>
                    )}
                    {l.tipoDocumento && l.tipoDocumento !== 'SEM_DOCUMENTO' && (
                      <div style={{ fontSize: 11, color: '#9ca3af' }}>
                        {TIPO_DOCUMENTO_LABELS[l.tipoDocumento]}
                        {l.numeroDocumento ? ` · ${l.numeroDocumento}` : ''}
                      </div>
                    )}
                    {l.numeroRecibo && (
                      <div style={{ fontSize: 11, color: '#9ca3af' }}>Recibo: {l.numeroRecibo}</div>
                    )}
                    {l.status === 'CANCELADO' && l.motivoCancelamento && (
                      <div style={{ fontSize: 11, color: '#dc2626', marginTop: 2 }}>
                        ✕ {l.motivoCancelamento}
                      </div>
                    )}
                  </td>
                  <td style={td}>{l.categoriaNome}</td>
                  <td style={td}>{FORMA_PAGAMENTO_LABELS[l.formaPagamento]}</td>
                  <td style={td}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 600,
                      background: STATUS_LANCAMENTO_COLORS[l.status] + '20',
                      color: STATUS_LANCAMENTO_COLORS[l.status],
                    }}>
                      {STATUS_LANCAMENTO_LABELS[l.status]}
                    </span>
                  </td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 700 }}>
                    <span style={{ color: l.tipo === 'RECEITA' ? '#16a34a' : '#dc2626' }}>
                      {l.tipo === 'RECEITA' ? '+' : '-'} {formatarValor(l.valor)}
                    </span>
                  </td>
                  <td style={td}>
                    {l.status !== 'CANCELADO' && (
                      <>
                        <button onClick={() => navigate(`/financeiro/${l.id}/editar`)} style={btnLink}>
                          Editar
                        </button>
                        <button
                          onClick={() => { setModalCancelar(l.id); setMotivoCancelamento(''); }}
                          style={{ ...btnLink, color: '#dc2626' }}
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 20 }}>
          <button onClick={() => carregar(page - 1)} disabled={page === 0} style={btnPaginacao}>← Anterior</button>
          <span style={{ color: '#6b7280', fontSize: 14 }}>Página {page + 1} de {totalPages}</span>
          <button onClick={() => carregar(page + 1)} disabled={page >= totalPages - 1} style={btnPaginacao}>Próxima →</button>
        </div>
      )}

      {/* Modal Cancelamento */}
      {modalCancelar && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: '100%', maxWidth: 420, boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700, color: '#111827' }}>Cancelar Lançamento</h2>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 16 }}>Informe o motivo do cancelamento:</p>
            <textarea
              value={motivoCancelamento}
              onChange={e => setMotivoCancelamento(e.target.value)}
              rows={3}
              placeholder="Ex: Lançamento duplicado, erro de valor..."
              style={{ ...inputStyle, resize: 'vertical', marginBottom: 16 }}
            />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setModalCancelar(null)} disabled={cancelando} style={btnSecondary}>Voltar</button>
              <button
                onClick={handleCancelar}
                disabled={cancelando || !motivoCancelamento.trim()}
                style={{ ...btnPrimary, background: '#dc2626', opacity: (cancelando || !motivoCancelamento.trim()) ? 0.6 : 1 }}
              >
                {cancelando ? 'Cancelando...' : 'Confirmar Cancelamento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: '#6b7280' };
const inputStyle: React.CSSProperties = { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff', boxSizing: 'border-box' };
const btnPrimary: React.CSSProperties = { padding: '8px 18px', background: '#4338ca', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 };
const btnSecondary: React.CSSProperties = { padding: '8px 18px', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontSize: 14 };
const btnLink: React.CSSProperties = { background: 'none', border: 'none', color: '#4338ca', cursor: 'pointer', fontWeight: 500, fontSize: 13, padding: '2px 8px' };
const btnPaginacao: React.CSSProperties = { padding: '6px 14px', border: '1px solid #d1d5db', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 13 };
const th: React.CSSProperties = { textAlign: 'left', padding: '12px 16px', fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' };
const td: React.CSSProperties = { padding: '12px 16px', fontSize: 14, color: '#111827', verticalAlign: 'middle' };
