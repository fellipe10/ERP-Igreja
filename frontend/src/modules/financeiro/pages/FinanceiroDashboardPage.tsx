import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type { RelatorioMensal, LancamentoResponse } from '../types/financeiro.types';
import { STATUS_LANCAMENTO_COLORS, STATUS_LANCAMENTO_LABELS } from '../types/financeiro.types';

export default function FinanceiroDashboardPage() {
  const navigate = useNavigate();

  const mesAtual = new Date().toISOString().slice(0, 7);
  const [relatorio, setRelatorio]           = useState<RelatorioMensal | null>(null);
  const [ultimos, setUltimos]               = useState<LancamentoResponse[]>([]);
  const [loadingRelatorio, setLoadingRelatorio] = useState(true);
  const [loadingUltimos, setLoadingUltimos] = useState(true);

  useEffect(() => {
    financeiroApi.relatorioMensal(mesAtual)
      .then(setRelatorio)
      .catch(() => {})
      .finally(() => setLoadingRelatorio(false));

    financeiroApi.listar({ page: 0, size: 8 })
      .then(d => setUltimos(d.content))
      .catch(() => {})
      .finally(() => setLoadingUltimos(false));
  }, []);

  function fmt(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatarMes(c: string) {
    const [ano, mes] = c.split('-');
    const nomes = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    return `${nomes[Number(mes) - 1]}/${ano}`;
  }

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#111827' }}>Financeiro</h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 14 }}>
            Visão geral de {relatorio ? formatarMes(relatorio.competencia) : mesAtual}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate('/financeiro/relatorio')} style={btnSecondary}>
            📊 Rel. Mensal
          </button>
          <button onClick={() => navigate('/financeiro/relatorio/anual')} style={btnSecondary}>
            📅 Rel. Anual
          </button>
          <button onClick={() => navigate('/financeiro/lancamentos')} style={btnSecondary}>
            📋 Lançamentos
          </button>
          <button onClick={() => navigate('/financeiro/recorrentes')} style={btnSecondary}>
            🔁 Recorrentes
          </button>
          <button onClick={() => navigate('/financeiro/orcamento')} style={btnSecondary}>
            🎯 Orçamento
          </button>
          <button onClick={() => navigate('/financeiro/categorias')} style={btnSecondary}>
            🏷 Categorias
          </button>
          <button onClick={() => navigate('/financeiro/centros-custo')} style={btnSecondary}>
            🏢 Centros de Custo
          </button>
          <button onClick={() => navigate('/financeiro/periodos')} style={btnSecondary}>
            🔒 Períodos
          </button>
          <button onClick={() => navigate('/financeiro/novo')} style={btnPrimary}>
            + Novo Lançamento
          </button>
        </div>
      </div>

      {/* Cards de resumo do mês */}
      {loadingRelatorio ? (
        <div style={{ textAlign: 'center', padding: 24, color: '#6b7280' }}>Carregando resumo...</div>
      ) : relatorio ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
          <div style={{ ...card, borderLeft: '4px solid #16a34a', cursor: 'pointer' }} onClick={() => navigate('/financeiro/lancamentos?tipo=RECEITA')}>
            <p style={cardLabel}>Receitas do Mês</p>
            <p style={{ ...cardValue, color: '#15803d' }}>{fmt(relatorio.totalReceitas)}</p>
            <p style={cardSub}>↑ Entradas confirmadas</p>
          </div>
          <div style={{ ...card, borderLeft: '4px solid #dc2626', cursor: 'pointer' }} onClick={() => navigate('/financeiro/lancamentos?tipo=DESPESA')}>
            <p style={cardLabel}>Despesas do Mês</p>
            <p style={{ ...cardValue, color: '#b91c1c' }}>{fmt(relatorio.totalDespesas)}</p>
            <p style={cardSub}>↓ Saídas confirmadas</p>
          </div>
          <div style={{ ...card, borderLeft: `4px solid ${relatorio.saldo >= 0 ? '#4338ca' : '#f59e0b'}` }}>
            <p style={cardLabel}>Saldo do Mês</p>
            <p style={{ ...cardValue, color: relatorio.saldo >= 0 ? '#4338ca' : '#d97706' }}>
              {fmt(relatorio.saldo)}
            </p>
            <p style={cardSub}>{relatorio.saldo >= 0 ? '✅ Positivo' : '⚠️ Negativo'}</p>
          </div>
          <div style={{ ...card, borderLeft: '4px solid #0891b2' }}>
            <p style={cardLabel}>Saldo Acumulado</p>
            <p style={{ ...cardValue, color: '#0891b2' }}>{fmt(relatorio.saldoAcumulado)}</p>
            <p style={cardSub}>Histórico total</p>
          </div>
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Top categorias do mês */}
        {relatorio && (
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20 }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#111827' }}>
              Categorias do Mês
            </h3>
            {relatorio.receitasPorCategoria.slice(0, 4).map(item => (
              <div key={'r-' + item.categoria} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                <span style={{ fontSize: 13, color: '#374151' }}>↑ {item.categoria}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#15803d' }}>{fmt(item.total)}</span>
              </div>
            ))}
            {relatorio.despesasPorCategoria.slice(0, 4).map(item => (
              <div key={'d-' + item.categoria} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                <span style={{ fontSize: 13, color: '#374151' }}>↓ {item.categoria}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#b91c1c' }}>{fmt(item.total)}</span>
              </div>
            ))}
            <button
              onClick={() => navigate('/financeiro/relatorio')}
              style={{ ...btnLink, marginTop: 12, display: 'block' }}
            >
              Ver relatório completo →
            </button>
          </div>
        )}

        {/* Últimos lançamentos */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#111827' }}>
            Últimos Lançamentos
          </h3>
          {loadingUltimos ? (
            <p style={{ color: '#6b7280', fontSize: 14 }}>Carregando...</p>
          ) : ultimos.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: 14 }}>Nenhum lançamento ainda.</p>
          ) : (
            ultimos.map(l => (
              <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>{l.descricao}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>
                    {new Date(l.dataLancamento + 'T12:00:00').toLocaleDateString('pt-BR')} · {l.categoriaNome}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: l.tipo === 'RECEITA' ? '#15803d' : '#b91c1c' }}>
                    {l.tipo === 'RECEITA' ? '+' : '-'}{fmt(l.valor)}
                  </div>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: STATUS_LANCAMENTO_COLORS[l.status],
                  }}>
                    {STATUS_LANCAMENTO_LABELS[l.status]}
                  </span>
                </div>
              </div>
            ))
          )}
          <button
            onClick={() => navigate('/financeiro/lancamentos')}
            style={{ ...btnLink, marginTop: 12, display: 'block' }}
          >
            Ver todos os lançamentos →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────

const btnPrimary: React.CSSProperties = { padding: '8px 18px', background: '#4338ca', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 };
const btnSecondary: React.CSSProperties = { padding: '8px 18px', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontSize: 14 };
const btnLink: React.CSSProperties = { background: 'none', border: 'none', color: '#4338ca', cursor: 'pointer', fontWeight: 500, fontSize: 13, padding: 0 };
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px 20px' };
const cardLabel: React.CSSProperties = { margin: '0 0 6px', fontSize: 12, color: '#6b7280', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' };
const cardValue: React.CSSProperties = { margin: '0 0 4px', fontSize: 22, fontWeight: 700 };
const cardSub: React.CSSProperties = { margin: 0, fontSize: 12, color: '#9ca3af' };
