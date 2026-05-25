import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { membroApi } from '../api/membro.api';
import type { MembroDetalhe, MembroResumo } from '../types/membro.types';
import {
  STATUS_LABELS,
  STATUS_COLORS,
  FORMA_INGRESSO_LABELS,
  TIPO_VINCULO_LABELS,
} from '../types/membro.types';

export default function MembroDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [membro, setMembro]   = useState<MembroDetalhe | null>(null);
  const [familia, setFamilia] = useState<MembroResumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro]       = useState('');

  // Modais de ação
  const [modalInativar, setModalInativar]   = useState(false);
  const [modalTransferir, setModalTransferir] = useState(false);
  const [motivo, setMotivo]                 = useState('');
  const [igrejaDestino, setIgrejaDestino]   = useState('');
  const [salvando, setSalvando]             = useState(false);

  useEffect(() => {
    if (!id) return;
    const numId = Number(id);

    Promise.all([
      membroApi.buscarPorId(numId),
      membroApi.buscarFamilia(numId),
    ])
      .then(([m, f]) => {
        setMembro(m);
        setFamilia(f);
      })
      .catch(() => setErro('Não foi possível carregar o membro.'))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Ações ──────────────────────────────────────────────────────────────────

  async function handleInativar() {
    if (!membro || !motivo.trim()) return;
    setSalvando(true);
    try {
      const atualizado = await membroApi.inativar(membro.id, motivo.trim());
      setMembro(atualizado);
      setModalInativar(false);
      setMotivo('');
    } catch {
      alert('Erro ao inativar membro.');
    } finally {
      setSalvando(false);
    }
  }

  async function handleTransferir() {
    if (!membro || !igrejaDestino.trim()) return;
    setSalvando(true);
    try {
      const atualizado = await membroApi.transferir(membro.id, igrejaDestino.trim());
      setMembro(atualizado);
      setModalTransferir(false);
      setIgrejaDestino('');
    } catch {
      alert('Erro ao transferir membro.');
    } finally {
      setSalvando(false);
    }
  }

  async function handleReativar() {
    if (!membro) return;
    if (!confirm('Reativar este membro?')) return;
    setSalvando(true);
    try {
      const atualizado = await membroApi.reativar(membro.id);
      setMembro(atualizado);
    } catch {
      alert('Erro ao reativar membro.');
    } finally {
      setSalvando(false);
    }
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  function fmt(valor: string | null | undefined): string {
    return valor || '—';
  }

  function fmtData(valor: string | null | undefined): string {
    if (!valor) return '—';
    const d = new Date(valor + 'T00:00:00');
    return d.toLocaleDateString('pt-BR');
  }

  function fmtDataHora(valor: string | null | undefined): string {
    if (!valor) return '—';
    return new Date(valor).toLocaleString('pt-BR');
  }

  function calcularIdade(dataNascimento: string | null): string {
    if (!dataNascimento) return '';
    const hoje = new Date();
    const nasc = new Date(dataNascimento + 'T00:00:00');
    let idade = hoje.getFullYear() - nasc.getFullYear();
    const m = hoje.getMonth() - nasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
    return ` (${idade} anos)`;
  }

  function iniciais(nome: string): string {
    return nome
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('');
  }

  // ── Renderização ───────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <span style={{ color: '#6b7280', fontSize: 15 }}>Carregando...</span>
      </div>
    );
  }

  if (erro || !membro) {
    return (
      <div style={{ padding: 32 }}>
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8 }}>
          {erro || 'Membro não encontrado.'}
        </div>
        <button onClick={() => navigate('/membros')} style={{ ...btnSecondary, marginTop: 16 }}>
          ← Voltar
        </button>
      </div>
    );
  }

  const podeInativar   = membro.status === 'ATIVO' || membro.status === 'VISITANTE';
  const podeTransferir = membro.status === 'ATIVO';
  const podeReativar   = membro.status === 'INATIVO' || membro.status === 'TRANSFERIDO';

  return (
    <div style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>

      {/* ── Cabeçalho ─────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/membros')} style={btnVoltar}>
          ← Membros
        </button>
      </div>

      {/* ── Perfil ────────────────────────────────────────────────────────── */}
      <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
        {/* Avatar */}
        <div style={{
          width: 72, height: 72, borderRadius: '50%', flexShrink: 0,
          background: '#e0e7ff', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 26, fontWeight: 700, color: '#4338ca',
          overflow: 'hidden',
        }}>
          {membro.fotoUrl
            ? <img src={membro.fotoUrl} style={{ width: 72, height: 72, objectFit: 'cover' }} />
            : iniciais(membro.nome)}
        </div>

        {/* Info principal */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#111827' }}>
              {membro.nome}
            </h1>
            {membro.nomeSocial && (
              <span style={{ fontSize: 13, color: '#6b7280' }}>({membro.nomeSocial})</span>
            )}
            <span style={{
              padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
              background: STATUS_COLORS[membro.status] + '20',
              color: STATUS_COLORS[membro.status],
            }}>
              {STATUS_LABELS[membro.status]}
            </span>
          </div>
          {membro.profissao && (
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>{membro.profissao}</p>
          )}
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>
            Cadastrado em {fmtDataHora(membro.criadoEm)}
            {membro.criadoPor ? ` por ${membro.criadoPor}` : ''}
          </p>
        </div>

        {/* Botões de ação */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate(`/membros/${membro.id}/editar`)} style={btnPrimary}>
            ✏️ Editar
          </button>
          {podeInativar && (
            <button onClick={() => setModalInativar(true)} style={btnPerigo}>
              Inativar
            </button>
          )}
          {podeTransferir && (
            <button onClick={() => setModalTransferir(true)} style={btnAviso}>
              Transferir
            </button>
          )}
          {podeReativar && (
            <button onClick={handleReativar} disabled={salvando} style={btnSucesso}>
              Reativar
            </button>
          )}
        </div>
      </div>

      {/* ── Grid de cards ─────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Dados Pessoais */}
        <div style={card}>
          <h2 style={cardTitulo}>👤 Dados Pessoais</h2>
          <Campo label="CPF"            valor={fmt(membro.cpf)} />
          <Campo label="RG"             valor={fmt(membro.rg)} />
          <Campo label="Nascimento"     valor={membro.dataNascimento ? fmtData(membro.dataNascimento) + calcularIdade(membro.dataNascimento) : '—'} />
          <Campo label="Sexo"           valor={membro.sexo === 'MASCULINO' ? 'Masculino' : membro.sexo === 'FEMININO' ? 'Feminino' : '—'} />
          <Campo label="Estado civil"   valor={ESTADO_CIVIL_LABELS[membro.estadoCivil ?? ''] ?? '—'} />
          <Campo label="Naturalidade"   valor={fmt(membro.naturalidade)} />
          <Campo label="Nacionalidade"  valor={fmt(membro.nacionalidade)} />
        </div>

        {/* Contato e Endereço */}
        <div style={card}>
          <h2 style={cardTitulo}>📞 Contato e Endereço</h2>
          <Campo label="E-mail"     valor={fmt(membro.email)} />
          <Campo label="Celular"    valor={fmt(membro.celular)} />
          <Campo label="Telefone"   valor={fmt(membro.telefone)} />
          <div style={divisor} />
          <Campo label="CEP"        valor={fmt(membro.cep)} />
          <Campo label="Logradouro" valor={membro.logradouro ? `${membro.logradouro}, ${membro.numero ?? 'S/N'}${membro.complemento ? ' – ' + membro.complemento : ''}` : '—'} />
          <Campo label="Bairro"     valor={fmt(membro.bairro)} />
          <Campo label="Cidade/UF"  valor={membro.cidade ? `${membro.cidade}${membro.estado ? ' – ' + membro.estado : ''}` : '—'} />
        </div>

        {/* Histórico Espiritual */}
        <div style={card}>
          <h2 style={cardTitulo}>✝️ Histórico Espiritual</h2>
          <Campo label="Forma de ingresso"       valor={membro.formaIngresso ? FORMA_INGRESSO_LABELS[membro.formaIngresso] : '—'} />
          <Campo label="Data de ingresso"        valor={fmtData(membro.dataIngresso)} />
          <Campo label="Data de conversão"       valor={fmtData(membro.dataConversao)} />
          <Campo label="Batismo nas águas"       valor={fmtData(membro.dataBatismoAgua)} />
          <Campo label="Batismo no Espírito"     valor={fmtData(membro.dataBatismoEspirito)} />
          {(membro.status === 'INATIVO' || membro.status === 'TRANSFERIDO' || membro.status === 'FALECIDO') && (
            <>
              <div style={divisor} />
              <Campo label="Motivo de saída"     valor={fmt(membro.motivoSaida)} />
              {membro.igrejaDestino && (
                <Campo label="Igreja destino"    valor={membro.igrejaDestino} />
              )}
              <Campo label="Data da alteração"   valor={fmtData(membro.dataAlteracaoStatus)} />
            </>
          )}
        </div>

        {/* Vínculo Familiar */}
        <div style={card}>
          <h2 style={cardTitulo}>👨‍👩‍👧 Vínculo Familiar</h2>
          {membro.responsavelNome && (
            <Campo
              label={`${membro.tipoVinculo ? TIPO_VINCULO_LABELS[membro.tipoVinculo] : 'Responsável'}`}
              valor={membro.responsavelNome}
              link={() => navigate(`/membros/${membro.responsavelId}`)}
            />
          )}
          {membro.conjugeNome && (
            <Campo
              label="Cônjuge"
              valor={membro.conjugeNome}
              link={() => navigate(`/membros/${membro.conjugeId}`)}
            />
          )}
          {!membro.responsavelNome && !membro.conjugeNome && familia.length === 0 && (
            <p style={{ color: '#9ca3af', fontSize: 13, margin: 0 }}>Nenhum vínculo cadastrado.</p>
          )}
          {familia.length > 0 && (
            <>
              <div style={divisor} />
              <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>
                Dependentes
              </p>
              {familia.map(f => (
                <div
                  key={f.id}
                  onClick={() => navigate(`/membros/${f.id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '6px 0', cursor: 'pointer',
                    borderBottom: '1px solid #f3f4f6',
                  }}
                >
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: '#e0e7ff', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 12, fontWeight: 600, color: '#4338ca',
                    flexShrink: 0,
                  }}>
                    {f.fotoUrl
                      ? <img src={f.fotoUrl} style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover' }} />
                      : iniciais(f.nome)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>{f.nome}</div>
                    <div style={{ fontSize: 11, color: STATUS_COLORS[f.status] }}>{STATUS_LABELS[f.status]}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Observações */}
      {membro.observacoes && (
        <div style={{ ...card, marginTop: 16 }}>
          <h2 style={cardTitulo}>📝 Observações</h2>
          <p style={{ margin: 0, fontSize: 14, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {membro.observacoes}
          </p>
        </div>
      )}

      {/* Atualizado em */}
      <p style={{ marginTop: 12, fontSize: 12, color: '#9ca3af', textAlign: 'right' }}>
        Última atualização: {fmtDataHora(membro.atualizadoEm)}
      </p>

      {/* ── Modal Inativar ─────────────────────────────────────────────────── */}
      {modalInativar && (
        <Modal titulo="Inativar membro" onClose={() => setModalInativar(false)}>
          <p style={{ margin: '0 0 12px', fontSize: 14, color: '#374151' }}>
            Informe o motivo para inativar <strong>{membro.nome}</strong>:
          </p>
          <textarea
            value={motivo}
            onChange={e => setMotivo(e.target.value)}
            rows={3}
            placeholder="Ex: Mudança de cidade, afastamento..."
            style={textareaStyle}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModalInativar(false)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={handleInativar}
              disabled={salvando || !motivo.trim()}
              style={btnPerigo}
            >
              {salvando ? 'Salvando...' : 'Confirmar Inativação'}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Modal Transferir ───────────────────────────────────────────────── */}
      {modalTransferir && (
        <Modal titulo="Transferir membro" onClose={() => setModalTransferir(false)}>
          <p style={{ margin: '0 0 12px', fontSize: 14, color: '#374151' }}>
            Informe a igreja de destino para <strong>{membro.nome}</strong>:
          </p>
          <input
            type="text"
            value={igrejaDestino}
            onChange={e => setIgrejaDestino(e.target.value)}
            placeholder="Nome da igreja destino..."
            style={inputStyle}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={() => setModalTransferir(false)} style={btnSecondary}>Cancelar</button>
            <button
              onClick={handleTransferir}
              disabled={salvando || !igrejaDestino.trim()}
              style={btnAviso}
            >
              {salvando ? 'Salvando...' : 'Confirmar Transferência'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Componentes auxiliares ─────────────────────────────────────────────────────

function Campo({ label, valor, link }: { label: string; valor: string; link?: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f9fafb' }}>
      <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500, minWidth: 120 }}>{label}</span>
      {link
        ? <span onClick={link} style={{ fontSize: 13, color: '#4338ca', cursor: 'pointer', textDecoration: 'underline', textAlign: 'right' }}>{valor}</span>
        : <span style={{ fontSize: 13, color: '#111827', textAlign: 'right' }}>{valor}</span>
      }
    </div>
  );
}

function Modal({ titulo, onClose, children }: { titulo: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 440, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' }}>{titulo}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#6b7280' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Mapa de labels extras ──────────────────────────────────────────────────────

const ESTADO_CIVIL_LABELS: Record<string, string> = {
  SOLTEIRO:     'Solteiro(a)',
  CASADO:       'Casado(a)',
  DIVORCIADO:   'Divorciado(a)',
  VIUVO:        'Viúvo(a)',
  UNIAO_ESTAVEL:'União estável',
  SEPARADO:     'Separado(a)',
};

// ── Estilos ────────────────────────────────────────────────────────────────────

const card: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: 12,
  padding: 20,
};

const cardTitulo: React.CSSProperties = {
  margin: '0 0 12px',
  fontSize: 13,
  fontWeight: 700,
  color: '#374151',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const divisor: React.CSSProperties = {
  borderTop: '1px solid #e5e7eb',
  margin: '10px 0',
};

const btnVoltar: React.CSSProperties = {
  background: 'none',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  padding: '6px 14px',
  cursor: 'pointer',
  fontSize: 13,
  color: '#374151',
  fontWeight: 500,
};

const btnPrimary: React.CSSProperties = {
  padding: '7px 16px',
  background: '#4338ca',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
};

const btnSecondary: React.CSSProperties = {
  padding: '7px 16px',
  background: '#fff',
  color: '#374151',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  cursor: 'pointer',
  fontSize: 13,
};

const btnPerigo: React.CSSProperties = {
  padding: '7px 16px',
  background: '#ef4444',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
};

const btnAviso: React.CSSProperties = {
  padding: '7px 16px',
  background: '#d97706',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
};

const btnSucesso: React.CSSProperties = {
  padding: '7px 16px',
  background: '#16a34a',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
  resize: 'vertical',
  boxSizing: 'border-box',
};
