import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { membroApi } from '../api/membro.api';
import type { MembroResumo, StatusMembro } from '../types/membro.types';
import { STATUS_LABELS, STATUS_COLORS } from '../types/membro.types';

export default function MembroListPage() {
  const navigate = useNavigate();

  const [membros, setMembros]     = useState<MembroResumo[]>([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading]     = useState(false);
  const [erro, setErro]           = useState('');

  // Filtros
  const [nome, setNome]     = useState('');
  const [status, setStatus] = useState<StatusMembro | ''>('');
  const [cidade, setCidade] = useState('');

  const SIZE = 20;

  const carregar = useCallback(async (p = 0) => {
    setLoading(true);
    setErro('');
    try {
      const data = await membroApi.listar({
        nome:   nome   || undefined,
        status: status || undefined,
        cidade: cidade || undefined,
        page: p,
        size: SIZE,
      });
      setMembros(data.content);
      setTotal(data.totalElements);
      setTotalPages(data.totalPages);
      setPage(p);
    } catch {
      setErro('Erro ao carregar membros. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [nome, status, cidade]);

  useEffect(() => { carregar(0); }, []);

  function handleBuscar(e: React.FormEvent) {
    e.preventDefault();
    carregar(0);
  }

  function calcularIdade(dataNascimento: string | null): string {
    if (!dataNascimento) return '—';
    const hoje = new Date();
    const nasc = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nasc.getFullYear();
    const m = hoje.getMonth() - nasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
    return `${idade} anos`;
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#111827' }}>Membros</h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '14px' }}>
            {total} {total === 1 ? 'membro encontrado' : 'membros encontrados'}
          </p>
        </div>
        <button
          onClick={() => navigate('/membros/novo')}
          style={btnPrimary}
        >
          + Novo Membro
        </button>
      </div>

      {/* Filtros */}
      <form onSubmit={handleBuscar} style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Buscar por nome..."
          value={nome}
          onChange={e => setNome(e.target.value)}
          style={inputStyle}
        />
        <select
          value={status}
          onChange={e => setStatus(e.target.value as StatusMembro | '')}
          style={{ ...inputStyle, width: '160px' }}
        >
          <option value="">Todos os status</option>
          {(Object.keys(STATUS_LABELS) as StatusMembro[]).map(s => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Cidade..."
          value={cidade}
          onChange={e => setCidade(e.target.value)}
          style={{ ...inputStyle, width: '160px' }}
        />
        <button type="submit" style={btnPrimary}>Buscar</button>
        <button
          type="button"
          onClick={() => { setNome(''); setStatus(''); setCidade(''); setTimeout(() => carregar(0), 0); }}
          style={btnSecondary}
        >
          Limpar
        </button>
      </form>

      {/* Erro */}
      {erro && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          {erro}
        </div>
      )}

      {/* Tabela */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={th}>Nome</th>
              <th style={th}>Contato</th>
              <th style={th}>Idade</th>
              <th style={th}>Status</th>
              <th style={th}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                  Carregando...
                </td>
              </tr>
            ) : membros.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                  Nenhum membro encontrado.
                </td>
              </tr>
            ) : (
              membros.map(m => (
                <tr key={m.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: '#e0e7ff', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: '14px', fontWeight: 600, color: '#4338ca',
                        flexShrink: 0,
                      }}>
                        {m.fotoUrl
                          ? <img src={m.fotoUrl} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                          : m.nome.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500 }}>{m.nome}</span>
                    </div>
                  </td>
                  <td style={td}>
                    <div style={{ fontSize: '13px' }}>
                      {m.celular && <div>{m.celular}</div>}
                      {m.email && <div style={{ color: '#6b7280' }}>{m.email}</div>}
                      {!m.celular && !m.email && <span style={{ color: '#9ca3af' }}>—</span>}
                    </div>
                  </td>
                  <td style={td}>{calcularIdade(m.dataNascimento)}</td>
                  <td style={td}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      background: STATUS_COLORS[m.status] + '20',
                      color: STATUS_COLORS[m.status],
                    }}>
                      {STATUS_LABELS[m.status]}
                    </span>
                  </td>
                  <td style={td}>
                    <button onClick={() => navigate(`/membros/${m.id}`)} style={btnLink}>Ver</button>
                    <button onClick={() => navigate(`/membros/${m.id}/editar`)} style={btnLink}>Editar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '20px' }}>
          <button
            onClick={() => carregar(page - 1)}
            disabled={page === 0}
            style={btnPaginacao}
          >
            ← Anterior
          </button>
          <span style={{ color: '#6b7280', fontSize: '14px' }}>
            Página {page + 1} de {totalPages}
          </span>
          <button
            onClick={() => carregar(page + 1)}
            disabled={page >= totalPages - 1}
            style={btnPaginacao}
          >
            Próxima →
          </button>
        </div>
      )}
    </div>
  );
}

// ── Estilos ──────────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: '1px solid #d1d5db',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none',
  flex: 1,
  minWidth: '180px',
};

const btnPrimary: React.CSSProperties = {
  padding: '8px 18px',
  background: '#4338ca',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '14px',
};

const btnSecondary: React.CSSProperties = {
  padding: '8px 18px',
  background: '#fff',
  color: '#374151',
  border: '1px solid #d1d5db',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '14px',
};

const btnLink: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#4338ca',
  cursor: 'pointer',
  fontWeight: 500,
  fontSize: '13px',
  padding: '2px 8px',
};

const btnPaginacao: React.CSSProperties = {
  padding: '6px 14px',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  background: '#fff',
  cursor: 'pointer',
  fontSize: '13px',
};

const th: React.CSSProperties = {
  textAlign: 'left',
  padding: '12px 16px',
  fontSize: '12px',
  fontWeight: 600,
  color: '#6b7280',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const td: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '14px',
  color: '#111827',
  verticalAlign: 'middle',
};
