import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type { RelatorioMensal } from '../types/financeiro.types';

export default function RelatorioMensalPage() {
  const navigate = useNavigate();

  const mesAtual = new Date().toISOString().slice(0, 7);
  const [competencia, setCompetencia] = useState(mesAtual);
  const [relatorio, setRelatorio]     = useState<RelatorioMensal | null>(null);
  const [loading, setLoading]         = useState(false);
  const [erro, setErro]               = useState('');
  const [exportando, setExportando]   = useState(false);

  async function carregar() {
    setLoading(true);
    setErro('');
    try {
      const data = await financeiroApi.relatorioMensal(competencia);
      setRelatorio(data);
    } catch {
      setErro('Erro ao carregar relatório.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  function handleBuscar(e: React.FormEvent) {
    e.preventDefault();
    carregar();
  }

  async function handleExportarExcel() {
    setExportando(true);
    setErro('');
    try {
      const blob = await financeiroApi.exportarExcel(competencia);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lancamentos-${competencia}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setErro('Erro ao exportar Excel.');
    } finally {
      setExportando(false);
    }
  }

  function fmt(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatarCompetencia(c: string) {
    const [ano, mes] = c.split('-');
    const nomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    return `${nomes[Number(mes) - 1]} ${ano}`;
  }

  const maxReceita = relatorio
    ? Math.max(...relatorio.receitasPorCategoria.map(i => i.total), 1)
    : 1;
  const maxDespesa = relatorio
    ? Math.max(...relatorio.despesasPorCategoria.map(i => i.total), 1)
    : 1;
  const maxCentro = relatorio
    ? Math.max(...(relatorio.despesasPorCentroCusto ?? []).map(i => i.total), 1)
    : 1;

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ marginBottom: 24 }}>
        <button onClick={() => navigate('/financeiro')} style={btnVoltar}>← Voltar</button>
        <h1 style={{ margin: '12px 0 4px', fontSize: 22, fontWeight: 700, color: '#111827' }}>Relatório Mensal</h1>
        <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
          Visão de entradas, saídas e saldo por competência.
        </p>
      </div>

      {/* Seletor de competência */}
      <form onSubmit={handleBuscar} style={{ display: 'flex', gap: 10, marginBottom: 28, alignItems: 'flex-end' }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: '#6b7280' }}>
            Competência
          </label>
          <input
            type="month"
            value={competencia}
            onChange={e => setCompetencia(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 }}
          />
        </div>
        <button type="submit" style={btnPrimary}>Gerar Relatório</button>
        {relatorio && (
          <button
            type="button"
            onClick={handleExportarExcel}
            disabled={exportando}
            style={{
              ...btnPrimary,
              background: '#16a34a',
              opacity: exportando ? 0.7 : 1,
            }}
          >
            {exportando ? 'Exportando...' : '📥 Exportar Excel'}
          </button>
        )}
      </form>

      {erro && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 20 }}>
          {erro}
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Carregando...</div>
      )}

      {relatorio && !loading && (
        <>
          <h2 style={{ fontSize: 17, fontWeight: 600, color: '#374151', marginBottom: 20 }}>
            {formatarCompetencia(relatorio.competencia)}
          </h2>

          {/* Cards de resumo */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
            <div style={{ ...card, borderLeft: '4px solid #16a34a' }}>
              <p style={cardLabel}>Total Receitas</p>
              <p style={{ ...cardValue, color: '#16a34a' }}>{fmt(relatorio.totalReceitas)}</p>
            </div>
            <div style={{ ...card, borderLeft: '4px solid #dc2626' }}>
              <p style={cardLabel}>Total Despesas</p>
              <p style={{ ...cardValue, color: '#dc2626' }}>{fmt(relatorio.totalDespesas)}</p>
            </div>
            <div style={{ ...card, borderLeft: `4px solid ${relatorio.saldo >= 0 ? '#4338ca' : '#f59e0b'}` }}>
              <p style={cardLabel}>Saldo do Mês</p>
              <p style={{ ...cardValue, color: relatorio.saldo >= 0 ? '#4338ca' : '#d97706' }}>
                {fmt(relatorio.saldo)}
              </p>
            </div>
            <div style={{ ...card, borderLeft: '4px solid #0891b2' }}>
              <p style={cardLabel}>Saldo Acumulado</p>
              <p style={{ ...cardValue, color: '#0891b2' }}>{fmt(relatorio.saldoAcumulado)}</p>
            </div>
          </div>

          {/* Gastos por Centro de Custo */}
          {relatorio.despesasPorCentroCusto && relatorio.despesasPorCentroCusto.length > 0 && (
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#374151' }}>
                🏷️ Gastos por Centro de Custo
              </h3>
              {relatorio.despesasPorCentroCusto.map(item => (
                <div key={item.categoria} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: '#374151' }}>{item.categoria}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
                      {item.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                  <div style={{ background: '#f3f4f6', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      background: '#6366f1',
                      borderRadius: 999,
                      width: `${(item.total / maxCentro) * 100}%`,
                      transition: 'width 0.4s',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Detalhamento por categoria */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

            {/* Receitas por categoria */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#15803d' }}>
                ↑ Receitas por Categoria
              </h3>
              {relatorio.receitasPorCategoria.length === 0 ? (
                <p style={{ color: '#9ca3af', fontSize: 14 }}>Nenhuma receita no período.</p>
              ) : (
                relatorio.receitasPorCategoria.map(item => (
                  <div key={item.categoria} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, color: '#374151' }}>{item.categoria}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#15803d' }}>{fmt(item.total)}</span>
                    </div>
                    <div style={{ background: '#f3f4f6', borderRadius: 999, height: 6, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        background: '#16a34a',
                        borderRadius: 999,
                        width: `${(item.total / maxReceita) * 100}%`,
                        transition: 'width 0.4s',
                      }} />
                    </div>
                  </div>
                ))
              )}
              <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 14, paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Total</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#15803d' }}>{fmt(relatorio.totalReceitas)}</span>
              </div>
            </div>

            {/* Despesas por categoria */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#b91c1c' }}>
                ↓ Despesas por Categoria
              </h3>
              {relatorio.despesasPorCategoria.length === 0 ? (
                <p style={{ color: '#9ca3af', fontSize: 14 }}>Nenhuma despesa no período.</p>
              ) : (
                relatorio.despesasPorCategoria.map(item => (
                  <div key={item.categoria} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, color: '#374151' }}>{item.categoria}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#b91c1c' }}>{fmt(item.total)}</span>
                    </div>
                    <div style={{ background: '#f3f4f6', borderRadius: 999, height: 6, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        background: '#dc2626',
                        borderRadius: 999,
                        width: `${(item.total / maxDespesa) * 100}%`,
                        transition: 'width 0.4s',
                      }} />
                    </div>
                  </div>
                ))
              )}
              <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 14, paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Total</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#b91c1c' }}>{fmt(relatorio.totalDespesas)}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────

const btnPrimary: React.CSSProperties = { padding: '8px 18px', background: '#4338ca', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 };
const btnVoltar: React.CSSProperties = { background: 'none', border: 'none', color: '#4338ca', cursor: 'pointer', fontSize: 14, fontWeight: 500, padding: 0 };
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px 20px' };
const cardLabel: React.CSSProperties = { margin: '0 0 6px', fontSize: 12, color: '#6b7280', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' };
const cardValue: React.CSSProperties = { margin: 0, fontSize: 22, fontWeight: 700 };
