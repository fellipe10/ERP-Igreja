import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type { CentroCusto } from '../types/financeiro.types';

export default function CentroCustoPage() {
  const navigate = useNavigate();

  const [centros, setCentros]           = useState<CentroCusto[]>([]);
  const [loading, setLoading]           = useState(false);
  const [erro, setErro]                 = useState('');
  const [sucesso, setSucesso]           = useState('');

  const [editando, setEditando]         = useState<Partial<CentroCusto> | null>(null);
  const [salvando, setSalvando]         = useState(false);
  const [confirmarId, setConfirmarId]   = useState<number | null>(null);
  const [desativando, setDesativando]   = useState(false);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setLoading(true);
    try {
      const data = await financeiroApi.listarCentrosCusto();
      setCentros(data);
    } catch {
      setErro('Erro ao carregar centros de custo.');
    } finally {
      setLoading(false);
    }
  }

  async function salvar() {
    if (!editando?.nome?.trim()) { setErro('Nome é obrigatório.'); return; }
    setSalvando(true);
    setErro('');
    try {
      if (editando.id) {
        await financeiroApi.atualizarCentroCusto(editando.id, editando);
        setSucesso('Centro de custo atualizado.');
      } else {
        await financeiroApi.criarCentroCusto(editando);
        setSucesso('Centro de custo criado.');
      }
      setEditando(null);
      await carregar();
    } catch {
      setErro('Erro ao salvar centro de custo.');
    } finally {
      setSalvando(false);
    }
  }

  async function desativar() {
    if (!confirmarId) return;
    setDesativando(true);
    try {
      await financeiroApi.desativarCentroCusto(confirmarId);
      setSucesso('Centro de custo desativado.');
      setConfirmarId(null);
      await carregar();
    } catch {
      setErro('Erro ao desativar.');
    } finally {
      setDesativando(false);
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <button onClick={() => navigate('/financeiro')} style={btnVoltar}>← Voltar</button>
          <h1 style={{ margin: '12px 0 4px', fontSize: 22, fontWeight: 700, color: '#111827' }}>
            Centros de Custo
          </h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
            Departamentos ou áreas para agrupar gastos e receitas.
          </p>
        </div>
        <button onClick={() => { setEditando({ nome: '', descricao: '' }); setSucesso(''); setErro(''); }} style={btnPrimary}>
          + Novo Centro
        </button>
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
            {editando.id ? 'Editar Centro de Custo' : 'Novo Centro de Custo'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={labelStyle}>Nome *</label>
              <input
                type="text"
                value={editando.nome ?? ''}
                onChange={e => setEditando(p => ({ ...p!, nome: e.target.value }))}
                placeholder="Ex: Missões, Jovens, Obras..."
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Descrição</label>
              <input
                type="text"
                value={editando.descricao ?? ''}
                onChange={e => setEditando(p => ({ ...p!, descricao: e.target.value }))}
                placeholder="Descrição opcional..."
                style={inputStyle}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button onClick={() => setEditando(null)} style={btnSecondary}>Cancelar</button>
            <button onClick={salvar} disabled={salvando} style={{ ...btnPrimary, opacity: salvando ? 0.7 : 1 }}>
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <p style={{ color: '#6b7280', textAlign: 'center', padding: 32 }}>Carregando...</p>
      ) : (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
          {centros.length === 0 ? (
            <p style={{ padding: 32, color: '#9ca3af', textAlign: 'center', fontSize: 14 }}>
              Nenhum centro de custo cadastrado.
            </p>
          ) : (
            centros.map((cc, i) => (
              <div key={cc.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 20px',
                borderBottom: i < centros.length - 1 ? '1px solid #f3f4f6' : 'none',
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>
                    🏷️ {cc.nome}
                  </div>
                  {cc.descricao && (
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{cc.descricao}</div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 999,
                    background: cc.ativo ? '#dcfce7' : '#f3f4f6',
                    color: cc.ativo ? '#15803d' : '#6b7280',
                    fontWeight: 600,
                  }}>
                    {cc.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                  <button onClick={() => { setEditando({ ...cc }); setSucesso(''); setErro(''); }} style={btnLink}>
                    Editar
                  </button>
                  {cc.ativo && (
                    <button onClick={() => setConfirmarId(cc.id)} style={{ ...btnLink, color: '#dc2626' }}>
                      Desativar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal confirmação */}
      {confirmarId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: '100%', maxWidth: 380 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700 }}>Desativar Centro de Custo?</h3>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>
              O centro ficará indisponível para novos lançamentos. Lançamentos existentes não serão afetados.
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
