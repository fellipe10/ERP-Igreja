import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type { CategoriaFinanceira, TipoLancamento } from '../types/financeiro.types';

export default function CategoriaPage() {
  const navigate = useNavigate();

  const [categorias, setCategorias]     = useState<CategoriaFinanceira[]>([]);
  const [loading, setLoading]           = useState(false);
  const [erro, setErro]                 = useState('');
  const [sucesso, setSucesso]           = useState('');

  // Formulário inline de criação/edição
  const [editando, setEditando]         = useState<Partial<CategoriaFinanceira> | null>(null);
  const [salvando, setSalvando]         = useState(false);

  // Confirmação de desativação
  const [confirmarId, setConfirmarId]   = useState<number | null>(null);
  const [desativando, setDesativando]   = useState(false);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setLoading(true);
    try {
      // Busca todas (sem filtro de tipo) para exibir na gestão
      const [receitas, despesas] = await Promise.all([
        financeiroApi.listarCategorias('RECEITA'),
        financeiroApi.listarCategorias('DESPESA'),
      ]);
      setCategorias([...receitas, ...despesas].sort((a, b) => {
        if (a.tipo !== b.tipo) return a.tipo.localeCompare(b.tipo);
        return a.nome.localeCompare(b.nome);
      }));
    } catch {
      setErro('Erro ao carregar categorias.');
    } finally {
      setLoading(false);
    }
  }

  function novaCategoria() {
    setEditando({ nome: '', tipo: 'RECEITA', descricao: '', ativa: true });
    setSucesso('');
    setErro('');
  }

  function editarCategoria(c: CategoriaFinanceira) {
    setEditando({ ...c });
    setSucesso('');
    setErro('');
  }

  async function salvar() {
    if (!editando?.nome?.trim()) { setErro('Nome é obrigatório.'); return; }
    if (!editando.tipo) { setErro('Tipo é obrigatório.'); return; }

    setSalvando(true);
    setErro('');
    try {
      if (editando.id) {
        await financeiroApi.atualizarCategoria(editando.id, editando);
        setSucesso('Categoria atualizada com sucesso.');
      } else {
        await financeiroApi.criarCategoria(editando);
        setSucesso('Categoria criada com sucesso.');
      }
      setEditando(null);
      await carregar();
    } catch {
      setErro('Erro ao salvar categoria.');
    } finally {
      setSalvando(false);
    }
  }

  async function desativar() {
    if (!confirmarId) return;
    setDesativando(true);
    try {
      await financeiroApi.desativarCategoria(confirmarId);
      setSucesso('Categoria desativada.');
      setConfirmarId(null);
      await carregar();
    } catch {
      setErro('Erro ao desativar categoria.');
    } finally {
      setDesativando(false);
    }
  }

  const receitas = categorias.filter(c => c.tipo === 'RECEITA');
  const despesas = categorias.filter(c => c.tipo === 'DESPESA');

  return (
    <div style={{ padding: 24, maxWidth: 860, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <button onClick={() => navigate('/financeiro')} style={btnVoltar}>← Voltar</button>
          <h1 style={{ margin: '12px 0 4px', fontSize: 22, fontWeight: 700, color: '#111827' }}>
            Categorias Financeiras
          </h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
            Gerencie as categorias de receitas e despesas.
          </p>
        </div>
        <button onClick={novaCategoria} style={btnPrimary}>+ Nova Categoria</button>
      </div>

      {/* Alertas */}
      {erro && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          {erro}
        </div>
      )}
      {sucesso && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          {sucesso}
        </div>
      )}

      {/* Formulário inline */}
      {editando && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#111827' }}>
            {editando.id ? 'Editar Categoria' : 'Nova Categoria'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={labelStyle}>Nome *</label>
              <input
                type="text"
                value={editando.nome ?? ''}
                onChange={e => setEditando(p => ({ ...p!, nome: e.target.value }))}
                placeholder="Ex: Dízimos, Aluguel..."
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Tipo *</label>
              <select
                value={editando.tipo ?? 'RECEITA'}
                onChange={e => setEditando(p => ({ ...p!, tipo: e.target.value as TipoLancamento }))}
                style={inputStyle}
                disabled={Boolean(editando.id)} // não permite mudar tipo ao editar
              >
                <option value="RECEITA">Receita</option>
                <option value="DESPESA">Despesa</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Descrição</label>
            <input
              type="text"
              value={editando.descricao ?? ''}
              onChange={e => setEditando(p => ({ ...p!, descricao: e.target.value }))}
              placeholder="Descrição opcional..."
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button onClick={() => setEditando(null)} style={btnSecondary}>Cancelar</button>
            <button onClick={salvar} disabled={salvando} style={{ ...btnPrimary, opacity: salvando ? 0.7 : 1 }}>
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: '#6b7280', textAlign: 'center', padding: 32 }}>Carregando...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Receitas */}
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: '#15803d', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ↑ Receitas ({receitas.length})
            </h2>
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
              {receitas.length === 0 ? (
                <p style={{ padding: 20, color: '#9ca3af', fontSize: 14, textAlign: 'center' }}>Nenhuma categoria.</p>
              ) : (
                receitas.map((c, i) => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderBottom: i < receitas.length - 1 ? '1px solid #f3f4f6' : 'none',
                  }}>
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>{c.nome}</span>
                      {c.descricao && (
                        <div style={{ fontSize: 12, color: '#9ca3af' }}>{c.descricao}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{
                        fontSize: 11, padding: '2px 8px', borderRadius: 999,
                        background: c.ativa ? '#dcfce7' : '#f3f4f6',
                        color: c.ativa ? '#15803d' : '#6b7280',
                        fontWeight: 600,
                      }}>
                        {c.ativa ? 'Ativa' : 'Inativa'}
                      </span>
                      <button onClick={() => editarCategoria(c)} style={btnLink}>Editar</button>
                      {c.ativa && (
                        <button onClick={() => setConfirmarId(c.id)} style={{ ...btnLink, color: '#dc2626' }}>
                          Desativar
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Despesas */}
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: '#b91c1c', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ↓ Despesas ({despesas.length})
            </h2>
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
              {despesas.length === 0 ? (
                <p style={{ padding: 20, color: '#9ca3af', fontSize: 14, textAlign: 'center' }}>Nenhuma categoria.</p>
              ) : (
                despesas.map((c, i) => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderBottom: i < despesas.length - 1 ? '1px solid #f3f4f6' : 'none',
                  }}>
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>{c.nome}</span>
                      {c.descricao && (
                        <div style={{ fontSize: 12, color: '#9ca3af' }}>{c.descricao}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{
                        fontSize: 11, padding: '2px 8px', borderRadius: 999,
                        background: c.ativa ? '#dcfce7' : '#f3f4f6',
                        color: c.ativa ? '#15803d' : '#6b7280',
                        fontWeight: 600,
                      }}>
                        {c.ativa ? 'Ativa' : 'Inativa'}
                      </span>
                      <button onClick={() => editarCategoria(c)} style={btnLink}>Editar</button>
                      {c.ativa && (
                        <button onClick={() => setConfirmarId(c.id)} style={{ ...btnLink, color: '#dc2626' }}>
                          Desativar
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmação desativação */}
      {confirmarId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: '100%', maxWidth: 380 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700 }}>Desativar Categoria?</h3>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>
              A categoria ficará indisponível para novos lançamentos. Lançamentos existentes não serão afetados.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmarId(null)} style={btnSecondary}>Cancelar</button>
              <button
                onClick={desativar}
                disabled={desativando}
                style={{ ...btnPrimary, background: '#dc2626', opacity: desativando ? 0.7 : 1 }}
              >
                {desativando ? 'Desativando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────
const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#374151' };
const inputStyle: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff' };
const btnPrimary: React.CSSProperties = { padding: '9px 20px', background: '#4338ca', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 };
const btnSecondary: React.CSSProperties = { padding: '9px 20px', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontSize: 14 };
const btnLink: React.CSSProperties = { background: 'none', border: 'none', color: '#4338ca', cursor: 'pointer', fontWeight: 500, fontSize: 13, padding: '2px 6px' };
const btnVoltar: React.CSSProperties = { background: 'none', border: 'none', color: '#4338ca', cursor: 'pointer', fontSize: 14, fontWeight: 500, padding: 0 };
