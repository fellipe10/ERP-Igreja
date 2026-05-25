import { useEffect, useState } from 'react';
import { financeiroApi } from '../api/financeiro.api';
import type { CategoriaFinanceira, Orcamento } from '../types/financeiro.types';

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
];

const competenciaAtual = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatCompetencia = (c: string) => {
  const [ano, mes] = c.split('-');
  return `${MESES[Number(mes) - 1]}/${ano}`;
};

// Gera lista de competências: 6 meses atrás até 6 meses à frente
const gerarCompetencias = (): string[] => {
  const lista: string[] = [];
  const hoje = new Date();
  for (let i = -6; i <= 6; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1);
    lista.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return lista.sort();
};

// Barra de progresso previsto vs realizado
function BarraProgresso({ previsto, realizado, tipo }: { previsto: number; realizado: number; tipo: 'RECEITA' | 'DESPESA' }) {
  if (previsto <= 0) return <span style={{ color: '#94a3b8', fontSize: 12 }}>Sem orçamento</span>;
  const pct = Math.min((realizado / previsto) * 100, 100);
  const excedido = realizado > previsto;
  const corBarra = tipo === 'RECEITA'
    ? (excedido ? '#16a34a' : '#3b82f6')
    : (excedido ? '#dc2626' : '#f59e0b');

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, color: '#64748b' }}>
        <span>{formatBRL(realizado)} realizado</span>
        <span style={{ color: excedido ? '#dc2626' : '#64748b', fontWeight: excedido ? 700 : 400 }}>
          {pct.toFixed(0)}%
          {excedido && tipo === 'DESPESA' && ' ⚠️'}
        </span>
      </div>
      <div style={{ background: '#f1f5f9', borderRadius: 99, height: 8, overflow: 'hidden' }}>
        <div
          style={{
            width: `${pct}%`, height: '100%', borderRadius: 99,
            background: corBarra,
            transition: 'width 0.4s ease',
          }}
        />
      </div>
      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
        Meta: {formatBRL(previsto)}
        {realizado > previsto && (
          <span style={{ color: '#dc2626', marginLeft: 8 }}>
            +{formatBRL(realizado - previsto)} excedido
          </span>
        )}
        {realizado <= previsto && previsto > 0 && (
          <span style={{ color: '#16a34a', marginLeft: 8 }}>
            {formatBRL(previsto - realizado)} restante
          </span>
        )}
      </div>
    </div>
  );
}

export default function OrcamentoPage() {
  const [competencia, setCompetencia] = useState(competenciaAtual);
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFinanceira[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Edição inline
  const [editandoId, setEditandoId] = useState<number | null>(null);  // categoriaId
  const [valorEditando, setValorEditando] = useState('');
  const [salvando, setSalvando] = useState(false);

  const competencias = gerarCompetencias();

  const carregar = async () => {
    setLoading(true);
    setErro('');
    try {
      const [orcs, cats] = await Promise.all([
        financeiroApi.listarOrcamento(competencia),
        financeiroApi.listarCategorias(),
      ]);
      setOrcamentos(orcs);
      setCategorias(cats.filter(c => c.ativa));
    } catch {
      setErro('Erro ao carregar orçamento.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, [competencia]);

  const getOrcamento = (categoriaId: number): Orcamento | undefined =>
    orcamentos.find(o => o.categoriaId === categoriaId);

  const iniciarEdicao = (catId: number) => {
    const orc = getOrcamento(catId);
    setEditandoId(catId);
    setValorEditando(orc ? String(orc.valorPlanejado) : '');
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setValorEditando('');
  };

  const salvarOrcamento = async (cat: CategoriaFinanceira) => {
    const valor = Number(valorEditando);
    if (isNaN(valor) || valor < 0) { setErro('Valor inválido.'); return; }
    setSalvando(true);
    setErro('');
    try {
      const orc = getOrcamento(cat.id);
      if (valor === 0 && orc) {
        await financeiroApi.excluirOrcamento(orc.id!);
      } else if (valor > 0) {
        await financeiroApi.salvarOrcamento({
          id: orc?.id,
          competencia,
          categoriaId: cat.id,
          valorPlanejado: valor,
        });
      }
      setEditandoId(null);
      setValorEditando('');
      await carregar();
      setSucesso('Orçamento salvo!');
      setTimeout(() => setSucesso(''), 2500);
    } catch {
      setErro('Erro ao salvar orçamento.');
    } finally {
      setSalvando(false);
    }
  };

  // Separar categorias por tipo
  const catsReceita = categorias.filter(c => c.tipo === 'RECEITA');
  const catsDespesa = categorias.filter(c => c.tipo === 'DESPESA');

  const totalPrevisto = (tipo: 'RECEITA' | 'DESPESA') =>
    orcamentos
      .filter(o => categorias.find(c => c.id === o.categoriaId)?.tipo === tipo)
      .reduce((acc, o) => acc + o.valorPlanejado, 0);

  const totalRealizado = (tipo: 'RECEITA' | 'DESPESA') =>
    orcamentos
      .filter(o => categorias.find(c => c.id === o.categoriaId)?.tipo === tipo)
      .reduce((acc, o) => acc + (o.valorRealizado ?? 0), 0);

  const renderTabela = (cats: CategoriaFinanceira[], tipo: 'RECEITA' | 'DESPESA') => (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 24 }}>
      <div style={{
        padding: '14px 20px', borderBottom: '1px solid #f1f5f9',
        background: tipo === 'RECEITA' ? '#f0fdf4' : '#fff7ed',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontWeight: 700, color: tipo === 'RECEITA' ? '#15803d' : '#c2410c', fontSize: 15 }}>
          {tipo === 'RECEITA' ? '📈 Receitas' : '📉 Despesas'}
        </span>
        <span style={{ fontSize: 13, color: '#64748b' }}>
          Previsto: <strong>{formatBRL(totalPrevisto(tipo))}</strong>
          {' · '}
          Realizado: <strong style={{ color: tipo === 'RECEITA' ? '#16a34a' : '#dc2626' }}>
            {formatBRL(totalRealizado(tipo))}
          </strong>
        </span>
      </div>
      {cats.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>
          Nenhuma categoria de {tipo === 'RECEITA' ? 'receita' : 'despesa'} cadastrada.
        </div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Categoria</th>
              <th style={{ ...thStyle, textAlign: 'right', width: 200 }}>Orçamento Previsto</th>
              <th style={{ ...thStyle, width: 260 }}>Realizado vs Previsto</th>
              <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {cats.map(cat => {
              const orc = getOrcamento(cat.id);
              const isEditando = editandoId === cat.id;
              return (
                <tr key={cat.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={tdStyle}>{cat.nome}</td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    {isEditando ? (
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={valorEditando}
                        autoFocus
                        onChange={e => setValorEditando(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') salvarOrcamento(cat); if (e.key === 'Escape') cancelarEdicao(); }}
                        style={{
                          width: 130, padding: '6px 10px', borderRadius: 6,
                          border: '2px solid #4f46e5', fontSize: 14, textAlign: 'right',
                        }}
                      />
                    ) : (
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>
                        {orc ? formatBRL(orc.valorPlanejado) : <span style={{ color: '#94a3b8' }}>—</span>}
                      </span>
                    )}
                  </td>
                  <td style={{ ...tdStyle, paddingRight: 24 }}>
                    <BarraProgresso
                      previsto={orc?.valorPlanejado ?? 0}
                      realizado={orc?.valorRealizado ?? 0}
                      tipo={tipo}
                    />
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    {isEditando ? (
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <button
                          onClick={() => salvarOrcamento(cat)}
                          disabled={salvando}
                          style={{
                            padding: '4px 10px', borderRadius: 6, border: 'none',
                            background: '#4f46e5', color: '#fff', cursor: 'pointer',
                            fontSize: 12, fontWeight: 600,
                          }}
                        >
                          ✓
                        </button>
                        <button
                          onClick={cancelarEdicao}
                          style={{
                            padding: '4px 10px', borderRadius: 6, border: '1px solid #e2e8f0',
                            background: '#fff', color: '#64748b', cursor: 'pointer', fontSize: 12,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => iniciarEdicao(cat.id)}
                        style={{
                          padding: '4px 12px', borderRadius: 6, border: '1px solid #e2e8f0',
                          background: '#fff', color: '#374151', cursor: 'pointer',
                          fontSize: 12, fontWeight: 500,
                        }}
                      >
                        {orc ? 'Editar' : 'Definir'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      {/* Cabeçalho */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', margin: 0 }}>
            Orçamento
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0' }}>
            Defina metas por categoria e acompanhe previsto vs realizado
          </p>
        </div>
        <select
          value={competencia}
          onChange={e => setCompetencia(e.target.value)}
          style={{
            padding: '10px 14px', borderRadius: 8, border: '1px solid #d1d5db',
            fontSize: 14, color: '#1e293b', background: '#fff', fontWeight: 600,
          }}
        >
          {competencias.map(c => (
            <option key={c} value={c}>{formatCompetencia(c)}</option>
          ))}
        </select>
      </div>

      {/* Alertas */}
      {erro && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8,
          padding: '12px 16px', color: '#dc2626', marginBottom: 16,
        }}>
          {erro}
        </div>
      )}
      {sucesso && (
        <div style={{
          background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8,
          padding: '12px 16px', color: '#16a34a', marginBottom: 16,
        }}>
          {sucesso}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>
          Carregando orçamento...
        </div>
      ) : (
        <>
          {/* Cards resumo */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
            <CardResumo
              label="Saldo Previsto"
              valor={totalPrevisto('RECEITA') - totalPrevisto('DESPESA')}
              descricao="Receitas - Despesas previstas"
              cor="#4f46e5"
            />
            <CardResumo
              label="Saldo Realizado"
              valor={totalRealizado('RECEITA') - totalRealizado('DESPESA')}
              descricao="Receitas - Despesas realizadas"
              cor={totalRealizado('RECEITA') - totalRealizado('DESPESA') >= 0 ? '#16a34a' : '#dc2626'}
            />
            <CardResumo
              label="Variação"
              valor={(totalRealizado('RECEITA') - totalRealizado('DESPESA')) - (totalPrevisto('RECEITA') - totalPrevisto('DESPESA'))}
              descricao="Realizado vs previsto"
              cor="#f59e0b"
            />
          </div>

          <div style={{
            background: '#fefce8', border: '1px solid #fde68a', borderRadius: 8,
            padding: '10px 16px', marginBottom: 20, fontSize: 13, color: '#92400e',
          }}>
            💡 Clique em <strong>Definir</strong> para adicionar uma meta. O valor realizado é atualizado automaticamente com base nos lançamentos do mês.
          </div>

          {renderTabela(catsReceita, 'RECEITA')}
          {renderTabela(catsDespesa, 'DESPESA')}
        </>
      )}
    </div>
  );
}

function CardResumo({ label, valor, descricao, cor }: { label: string; valor: number; descricao: string; cor: string }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
      padding: '20px 24px',
    }}>
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: cor, marginBottom: 4 }}>
        {valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
      </div>
      <div style={{ fontSize: 12, color: '#94a3b8' }}>{descricao}</div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '12px 16px', fontSize: 12, fontWeight: 600,
  color: '#64748b', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em',
};
const tdStyle: React.CSSProperties = { padding: '14px 16px', fontSize: 14, color: '#374151' };
