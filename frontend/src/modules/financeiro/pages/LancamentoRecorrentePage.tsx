import { useEffect, useState } from 'react';
import { financeiroApi } from '../api/financeiro.api';
import type { CategoriaFinanceira, LancamentoRecorrente, TipoLancamento } from '../types/financeiro.types';

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
];

const competenciaAtual = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const labelTipo = (tipo: TipoLancamento) => (tipo === 'RECEITA' ? 'Receita' : 'Despesa');
const corTipo = (tipo: TipoLancamento) => (tipo === 'RECEITA' ? '#16a34a' : '#dc2626');

interface FormState {
  descricao: string;
  tipo: TipoLancamento;
  valor: string;
  categoriaId: string;
  diaVencimento: string;
  ativo: boolean;
}

const FORM_VAZIO: FormState = {
  descricao: '',
  tipo: 'DESPESA',
  valor: '',
  categoriaId: '',
  diaVencimento: '1',
  ativo: true,
};

export default function LancamentoRecorrentePage() {
  const [recorrentes, setRecorrentes] = useState<LancamentoRecorrente[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFinanceira[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  // Modal
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(FORM_VAZIO);
  const [salvando, setSalvando] = useState(false);

  // Gerar mês
  const [competenciaGerar, setCompetenciaGerar] = useState(competenciaAtual);
  const [gerando, setGerando] = useState(false);

  const carregar = async () => {
    setLoading(true);
    try {
      const [rec, cats] = await Promise.all([
        financeiroApi.listarRecorrentes(),
        financeiroApi.listarCategorias(),
      ]);
      setRecorrentes(rec);
      setCategorias(cats);
    } catch {
      setErro('Erro ao carregar lançamentos recorrentes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setModalAberto(true);
    setErro('');
  };

  const abrirEditar = (r: LancamentoRecorrente) => {
    setEditandoId(r.id ?? null);
    setForm({
      descricao: r.descricao,
      tipo: r.tipo,
      valor: String(r.valor),
      categoriaId: String(r.categoriaId),
      diaVencimento: String(r.diaVencimento),
      ativo: r.ativo ?? true,
    });
    setModalAberto(true);
    setErro('');
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditandoId(null);
    setForm(FORM_VAZIO);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.descricao.trim()) { setErro('Informe a descrição.'); return; }
    if (!form.valor || Number(form.valor) <= 0) { setErro('Informe um valor válido.'); return; }
    if (!form.categoriaId) { setErro('Selecione uma categoria.'); return; }
    const dia = Number(form.diaVencimento);
    if (dia < 1 || dia > 31) { setErro('Dia de vencimento deve ser entre 1 e 31.'); return; }

    setSalvando(true);
    setErro('');
    try {
      const dto: Partial<LancamentoRecorrente> = {
        descricao: form.descricao,
        tipo: form.tipo,
        valor: Number(form.valor),
        categoriaId: Number(form.categoriaId),
        diaVencimento: dia,
        ativo: form.ativo,
      };
      if (editandoId) {
        await financeiroApi.atualizarRecorrente(editandoId, dto);
        setSucesso('Lançamento recorrente atualizado!');
      } else {
        await financeiroApi.criarRecorrente(dto);
        setSucesso('Lançamento recorrente criado!');
      }
      fecharModal();
      await carregar();
      setTimeout(() => setSucesso(''), 3000);
    } catch {
      setErro('Erro ao salvar lançamento recorrente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleDesativar = async (id: number, ativo: boolean) => {
    if (!confirm(`Deseja ${ativo ? 'desativar' : 'reativar'} este lançamento recorrente?`)) return;
    try {
      if (ativo) {
        await financeiroApi.desativarRecorrente(id);
        setSucesso('Lançamento desativado.');
      } else {
        await financeiroApi.atualizarRecorrente(id, { ativo: true });
        setSucesso('Lançamento reativado.');
      }
      await carregar();
      setTimeout(() => setSucesso(''), 3000);
    } catch {
      setErro('Erro ao alterar status do lançamento.');
    }
  };

  const handleGerar = async () => {
    if (!competenciaGerar) { setErro('Selecione a competência para gerar.'); return; }
    if (!confirm(`Gerar lançamentos recorrentes para ${competenciaGerar}?`)) return;
    setGerando(true);
    setErro('');
    try {
      await financeiroApi.gerarRecorrentesParaCompetencia(competenciaGerar);
      setSucesso(`Lançamentos gerados para ${competenciaGerar} com sucesso!`);
      setTimeout(() => setSucesso(''), 4000);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Erro ao gerar lançamentos.';
      setErro(msg);
    } finally {
      setGerando(false);
    }
  };

  const catsFiltradas = categorias.filter(c => c.tipo === form.tipo && c.ativa);

  const recAtivos = recorrentes.filter(r => r.ativo);
  const recInativos = recorrentes.filter(r => !r.ativo);

  // Gerar lista de competências (próximos 6 meses + últimos 3)
  const competencias: string[] = [];
  const hoje = new Date();
  for (let i = -3; i <= 6; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1);
    competencias.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  competencias.sort();

  const formatCompetencia = (c: string) => {
    const [ano, mes] = c.split('-');
    return `${MESES[Number(mes) - 1]}/${ano}`;
  };

  const nomeCategoria = (id: number) => categorias.find(c => c.id === id)?.nome ?? '-';

  if (loading) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: '#64748b' }}>
        Carregando lançamentos recorrentes...
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      {/* Cabeçalho */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', margin: 0 }}>
            Lançamentos Recorrentes
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0' }}>
            Gerencie receitas e despesas que se repetem mensalmente
          </p>
        </div>
        <button
          onClick={abrirNovo}
          style={{
            background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8,
            padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14,
          }}
        >
          + Novo Recorrente
        </button>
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

      {/* Card Gerar para competência */}
      <div style={{
        background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12,
        padding: 20, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
      }}>
        <div style={{ fontSize: 28 }}>⚡</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: '#1e40af', marginBottom: 4 }}>
            Gerar lançamentos para uma competência
          </div>
          <div style={{ fontSize: 13, color: '#3b82f6' }}>
            Cria automaticamente os lançamentos baseados nos recorrentes ativos abaixo.
          </div>
        </div>
        <select
          value={competenciaGerar}
          onChange={e => setCompetenciaGerar(e.target.value)}
          style={{
            padding: '8px 12px', borderRadius: 8, border: '1px solid #93c5fd',
            background: '#fff', fontSize: 14, color: '#1e293b',
          }}
        >
          {competencias.map(c => (
            <option key={c} value={c}>{formatCompetencia(c)}</option>
          ))}
        </select>
        <button
          onClick={handleGerar}
          disabled={gerando}
          style={{
            background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8,
            padding: '10px 20px', fontWeight: 600, cursor: gerando ? 'not-allowed' : 'pointer',
            fontSize: 14, opacity: gerando ? 0.7 : 1,
          }}
        >
          {gerando ? 'Gerando...' : 'Gerar Agora'}
        </button>
      </div>

      {/* Tabela ativos */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 24 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
          <span style={{ fontWeight: 600, color: '#1e293b' }}>
            Ativos ({recAtivos.length})
          </span>
        </div>
        {recAtivos.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
            Nenhum lançamento recorrente ativo. Crie o primeiro!
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={thStyle}>Descrição</th>
                <th style={thStyle}>Tipo</th>
                <th style={thStyle}>Categoria</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Valor</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Dia Venc.</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {recAtivos.map(r => (
                <tr key={r.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={tdStyle}>{r.descricao}</td>
                  <td style={tdStyle}>
                    <span style={{
                      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
                      background: r.tipo === 'RECEITA' ? '#dcfce7' : '#fee2e2',
                      color: corTipo(r.tipo), fontWeight: 600, fontSize: 12,
                    }}>
                      {labelTipo(r.tipo)}
                    </span>
                  </td>
                  <td style={tdStyle}>{nomeCategoria(r.categoriaId)}</td>
                  <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, color: corTipo(r.tipo) }}>
                    {r.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    Dia {r.diaVencimento}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                      <button
                        onClick={() => abrirEditar(r)}
                        style={btnSecundario}
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDesativar(r.id!, r.ativo ?? true)}
                        style={{ ...btnSecundario, color: '#dc2626', borderColor: '#fca5a5' }}
                      >
                        Desativar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Inativos */}
      {recInativos.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
            <span style={{ fontWeight: 600, color: '#94a3b8' }}>
              Inativos ({recInativos.length})
            </span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={thStyle}>Descrição</th>
                <th style={thStyle}>Tipo</th>
                <th style={thStyle}>Categoria</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Valor</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Dia Venc.</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {recInativos.map(r => (
                <tr key={r.id} style={{ borderTop: '1px solid #f1f5f9', opacity: 0.6 }}>
                  <td style={tdStyle}>{r.descricao}</td>
                  <td style={tdStyle}>
                    <span style={{
                      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
                      background: '#f1f5f9', color: '#64748b', fontWeight: 600, fontSize: 12,
                    }}>
                      {labelTipo(r.tipo)}
                    </span>
                  </td>
                  <td style={tdStyle}>{nomeCategoria(r.categoriaId)}</td>
                  <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, color: '#94a3b8' }}>
                    {r.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>Dia {r.diaVencimento}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <button
                      onClick={() => handleDesativar(r.id!, r.ativo ?? true)}
                      style={{ ...btnSecundario, color: '#16a34a', borderColor: '#86efac' }}
                    >
                      Reativar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalAberto && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#fff', borderRadius: 16, padding: 32, width: '100%',
            maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          }}>
            <h2 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 700, color: '#1e293b' }}>
              {editandoId ? 'Editar Recorrente' : 'Novo Lançamento Recorrente'}
            </h2>

            {erro && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8,
                padding: '10px 14px', color: '#dc2626', marginBottom: 16, fontSize: 13,
              }}>
                {erro}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={campoStyle}>
                <label style={labelStyle}>Descrição *</label>
                <input
                  value={form.descricao}
                  onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                  placeholder="Ex: Aluguel do templo"
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={campoStyle}>
                  <label style={labelStyle}>Tipo *</label>
                  <select
                    value={form.tipo}
                    onChange={e => setForm(f => ({ ...f, tipo: e.target.value as TipoLancamento, categoriaId: '' }))}
                    style={inputStyle}
                  >
                    <option value="RECEITA">Receita</option>
                    <option value="DESPESA">Despesa</option>
                  </select>
                </div>
                <div style={campoStyle}>
                  <label style={labelStyle}>Valor (R$) *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.valor}
                    onChange={e => setForm(f => ({ ...f, valor: e.target.value }))}
                    placeholder="0,00"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={campoStyle}>
                  <label style={labelStyle}>Categoria *</label>
                  <select
                    value={form.categoriaId}
                    onChange={e => setForm(f => ({ ...f, categoriaId: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value="">Selecione...</option>
                    {catsFiltradas.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
                <div style={campoStyle}>
                  <label style={labelStyle}>Dia de vencimento *</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={form.diaVencimento}
                    onChange={e => setForm(f => ({ ...f, diaVencimento: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              </div>

              {editandoId && (
                <div style={{ ...campoStyle, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    id="ativo"
                    checked={form.ativo}
                    onChange={e => setForm(f => ({ ...f, ativo: e.target.checked }))}
                  />
                  <label htmlFor="ativo" style={{ fontSize: 14, color: '#374151', cursor: 'pointer' }}>
                    Ativo
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
                <button
                  type="button"
                  onClick={fecharModal}
                  style={{
                    padding: '10px 20px', borderRadius: 8, border: '1px solid #e2e8f0',
                    background: '#fff', color: '#374151', cursor: 'pointer', fontWeight: 500,
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  style={{
                    padding: '10px 24px', borderRadius: 8, border: 'none',
                    background: '#4f46e5', color: '#fff', fontWeight: 600,
                    cursor: salvando ? 'not-allowed' : 'pointer', opacity: salvando ? 0.7 : 1,
                  }}
                >
                  {salvando ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────────────────
const thStyle: React.CSSProperties = {
  padding: '12px 16px', fontSize: 12, fontWeight: 600,
  color: '#64748b', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em',
};
const tdStyle: React.CSSProperties = { padding: '14px 16px', fontSize: 14, color: '#374151' };
const btnSecundario: React.CSSProperties = {
  padding: '5px 12px', borderRadius: 6, border: '1px solid #e2e8f0',
  background: '#fff', color: '#374151', cursor: 'pointer', fontSize: 13, fontWeight: 500,
};
const campoStyle: React.CSSProperties = { marginBottom: 14 };
const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 };
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #d1d5db',
  fontSize: 14, color: '#1e293b', boxSizing: 'border-box' as const,
};
