import { useEffect, useState } from 'react';
import { financeiroApi } from '../api/financeiro.api';
import type { RelatorioAnual } from '../types/financeiro.types';

const MESES_ABREV = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Barra horizontal para gráfico
function BarraHorizontal({
  receita, despesa, maxVal,
}: { receita: number; despesa: number; maxVal: number }) {
  const pctR = maxVal > 0 ? (receita / maxVal) * 100 : 0;
  const pctD = maxVal > 0 ? (despesa / maxVal) * 100 : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ background: '#f1f5f9', borderRadius: 99, height: 8, overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pctR}%`, background: '#22c55e', borderRadius: 99 }} />
      </div>
      <div style={{ background: '#f1f5f9', borderRadius: 99, height: 8, overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pctD}%`, background: '#f87171', borderRadius: 99 }} />
      </div>
    </div>
  );
}

export default function RelatorioAnualPage() {
  const anoAtual = new Date().getFullYear();
  const [ano, setAno] = useState(anoAtual);
  const [relatorio, setRelatorio] = useState<RelatorioAnual | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  const anos = Array.from({ length: 5 }, (_, i) => anoAtual - i);

  const carregar = async () => {
    setLoading(true);
    setErro('');
    try {
      const data = await financeiroApi.relatorioAnual(ano);
      setRelatorio(data);
    } catch {
      setErro('Erro ao carregar relatório anual.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, [ano]);

  const maxVal = relatorio
    ? Math.max(...relatorio.meses.map(m => Math.max(m.receitas, m.despesas)), 1)
    : 1;

  const melhorMes = relatorio?.meses.reduce((best, m) => {
    const saldo = m.receitas - m.despesas;
    const bestSaldo = best.receitas - best.despesas;
    return saldo > bestSaldo ? m : best;
  }, relatorio.meses[0]);

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      {/* Cabeçalho */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', margin: 0 }}>
            Relatório Anual
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0' }}>
            Evolução financeira mês a mês
          </p>
        </div>
        <select
          value={ano}
          onChange={e => setAno(Number(e.target.value))}
          style={{
            padding: '10px 14px', borderRadius: 8, border: '1px solid #d1d5db',
            fontSize: 14, color: '#1e293b', background: '#fff', fontWeight: 600,
          }}
        >
          {anos.map(a => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>

      {/* Erro */}
      {erro && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8,
          padding: '12px 16px', color: '#dc2626', marginBottom: 16,
        }}>
          {erro}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
          Carregando relatório anual...
        </div>
      ) : relatorio ? (
        <>
          {/* Cards totais anuais */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
            <CardTotal
              label="Total Receitas"
              valor={relatorio.totalAnualReceitas}
              cor="#16a34a"
              bg="#f0fdf4"
              icon="📈"
            />
            <CardTotal
              label="Total Despesas"
              valor={relatorio.totalAnualDespesas}
              cor="#dc2626"
              bg="#fef2f2"
              icon="📉"
            />
            <CardTotal
              label="Saldo do Ano"
              valor={relatorio.saldoAnual}
              cor={relatorio.saldoAnual >= 0 ? '#4f46e5' : '#dc2626'}
              bg={relatorio.saldoAnual >= 0 ? '#eef2ff' : '#fef2f2'}
              icon="💰"
            />
            <CardTotal
              label="Melhor Mês"
              valor={melhorMes ? melhorMes.receitas - melhorMes.despesas : 0}
              cor="#f59e0b"
              bg="#fffbeb"
              icon="🏆"
              extra={melhorMes?.mesNome ?? ''}
            />
          </div>

          {/* Legenda */}
          <div style={{ display: 'flex', gap: 20, marginBottom: 16, fontSize: 13 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 14, height: 14, borderRadius: 3, background: '#22c55e' }} />
              <span style={{ color: '#64748b' }}>Receitas</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 14, height: 14, borderRadius: 3, background: '#f87171' }} />
              <span style={{ color: '#64748b' }}>Despesas</span>
            </div>
          </div>

          {/* Tabela mensal */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={thStyle}>Mês</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Receitas</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Despesas</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Saldo</th>
                  <th style={{ ...thStyle, width: 200 }}>Evolução</th>
                </tr>
              </thead>
              <tbody>
                {relatorio.meses.map((m, idx) => {
                  const saldo = m.receitas - m.despesas;
                  const nomeMes = m.mesNome;
                  const abrevMes = MESES_ABREV[Number(m.competencia.split('-')[1]) - 1];
                  const isAtual = m.competencia === `${ano}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
                  return (
                    <tr
                      key={m.competencia}
                      style={{
                        borderTop: '1px solid #f1f5f9',
                        background: isAtual ? '#f8faff' : idx % 2 === 0 ? '#fff' : '#fafafa',
                      }}
                    >
                      <td style={{ ...tdStyle, fontWeight: isAtual ? 700 : 400 }}>
                        <span style={{ display: 'none' }}>{nomeMes}</span>
                        <span>{abrevMes}</span>
                        {isAtual && (
                          <span style={{
                            marginLeft: 8, fontSize: 10, background: '#4f46e5',
                            color: '#fff', padding: '1px 6px', borderRadius: 99, fontWeight: 700,
                          }}>
                            atual
                          </span>
                        )}
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'right', color: '#16a34a', fontWeight: 600 }}>
                        {m.receitas > 0 ? formatBRL(m.receitas) : <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'right', color: '#dc2626', fontWeight: 600 }}>
                        {m.despesas > 0 ? formatBRL(m.despesas) : <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>
                      <td style={{
                        ...tdStyle, textAlign: 'right', fontWeight: 700,
                        color: saldo >= 0 ? '#1e293b' : '#dc2626',
                      }}>
                        {m.receitas === 0 && m.despesas === 0
                          ? <span style={{ color: '#cbd5e1' }}>—</span>
                          : formatBRL(saldo)
                        }
                      </td>
                      <td style={{ ...tdStyle, paddingRight: 20 }}>
                        {(m.receitas > 0 || m.despesas > 0) && (
                          <BarraHorizontal receita={m.receitas} despesa={m.despesas} maxVal={maxVal} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid #e2e8f0', background: '#f8fafc' }}>
                  <td style={{ ...tdStyle, fontWeight: 700, color: '#1e293b' }}>TOTAL</td>
                  <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 700, color: '#16a34a', fontSize: 15 }}>
                    {formatBRL(relatorio.totalAnualReceitas)}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 700, color: '#dc2626', fontSize: 15 }}>
                    {formatBRL(relatorio.totalAnualDespesas)}
                  </td>
                  <td style={{
                    ...tdStyle, textAlign: 'right', fontWeight: 700, fontSize: 15,
                    color: relatorio.saldoAnual >= 0 ? '#4f46e5' : '#dc2626',
                  }}>
                    {formatBRL(relatorio.saldoAnual)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Gráfico de barras simples */}
          <div style={{
            marginTop: 24, background: '#fff', borderRadius: 12,
            border: '1px solid #e2e8f0', padding: 24,
          }}>
            <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700, color: '#1e293b' }}>
              Visão Comparativa Mensal
            </h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 160 }}>
              {relatorio.meses.map(m => {
                const mesIdx = Number(m.competencia.split('-')[1]) - 1;
                const hR = maxVal > 0 ? (m.receitas / maxVal) * 140 : 0;
                const hD = maxVal > 0 ? (m.despesas / maxVal) * 140 : 0;
                return (
                  <div key={m.competencia} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 140 }}>
                      <div
                        title={`Receita: ${formatBRL(m.receitas)}`}
                        style={{
                          width: 12, height: hR, background: '#22c55e',
                          borderRadius: '4px 4px 0 0', transition: 'height 0.4s ease',
                          minHeight: hR > 0 ? 2 : 0,
                        }}
                      />
                      <div
                        title={`Despesa: ${formatBRL(m.despesas)}`}
                        style={{
                          width: 12, height: hD, background: '#f87171',
                          borderRadius: '4px 4px 0 0', transition: 'height 0.4s ease',
                          minHeight: hD > 0 ? 2 : 0,
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 10, color: '#94a3b8' }}>{MESES_ABREV[mesIdx]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
          Nenhum dado encontrado para {ano}.
        </div>
      )}
    </div>
  );
}

function CardTotal({
  label, valor, cor, bg, icon, extra,
}: { label: string; valor: number; cor: string; bg: string; icon: string; extra?: string }) {
  return (
    <div style={{ background: bg, borderRadius: 12, border: '1px solid #e2e8f0', padding: '20px 22px' }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: cor }}>
        {valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
      </div>
      {extra && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{extra}</div>}
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '12px 16px', fontSize: 12, fontWeight: 600,
  color: '#64748b', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em',
};
const tdStyle: React.CSSProperties = { padding: '14px 16px', fontSize: 14, color: '#374151' };
