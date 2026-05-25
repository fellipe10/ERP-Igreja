import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { membroApi } from '../api/membro.api';
import type { MembroRequest, Sexo, EstadoCivil, FormaIngresso, StatusMembro } from '../types/membro.types';

type Aba = 'pessoal' | 'contato' | 'espiritual' | 'familiar';

const ABA_LABELS: Record<Aba, string> = {
  pessoal:   '👤 Dados Pessoais',
  contato:   '📞 Contato e Endereço',
  espiritual:'✝️ Histórico Espiritual',
  familiar:  '👨‍👩‍👧 Vínculo Familiar',
};

export default function MembroFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdicao = !!id;

  const [aba, setAba] = useState<Aba>('pessoal');
  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(isEdicao);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [form, setForm] = useState<MembroRequest>({
    nome: '',
    nacionalidade: 'Brasileira',
    status: 'ATIVO',
  });

  // Carrega dados se for edição
  useEffect(() => {
    if (!isEdicao) return;
    setLoadingDados(true);
    membroApi.buscarPorId(Number(id))
      .then(m => {
        setForm({
          nome:              m.nome,
          nomeSocial:        m.nomeSocial ?? undefined,
          cpf:               m.cpf ?? undefined,
          rg:                m.rg ?? undefined,
          dataNascimento:    m.dataNascimento ?? undefined,
          sexo:              m.sexo ?? undefined,
          estadoCivil:       m.estadoCivil ?? undefined,
          profissao:         m.profissao ?? undefined,
          naturalidade:      m.naturalidade ?? undefined,
          nacionalidade:     m.nacionalidade ?? 'Brasileira',
          email:             m.email ?? undefined,
          telefone:          m.telefone ?? undefined,
          celular:           m.celular ?? undefined,
          cep:               m.cep ?? undefined,
          logradouro:        m.logradouro ?? undefined,
          numero:            m.numero ?? undefined,
          complemento:       m.complemento ?? undefined,
          bairro:            m.bairro ?? undefined,
          cidade:            m.cidade ?? undefined,
          estado:            m.estado ?? undefined,
          status:            m.status,
          dataConversao:     m.dataConversao ?? undefined,
          dataBatismoAgua:   m.dataBatismoAgua ?? undefined,
          dataBatismoEspirito: m.dataBatismoEspirito ?? undefined,
          dataIngresso:      m.dataIngresso ?? undefined,
          formaIngresso:     m.formaIngresso ?? undefined,
          responsavelId:     m.responsavelId ?? undefined,
          conjugeId:         m.conjugeId ?? undefined,
          observacoes:       m.observacoes ?? undefined,
        });
      })
      .catch(() => setErro('Erro ao carregar dados do membro.'))
      .finally(() => setLoadingDados(false));
  }, [id, isEdicao]);

  function set<K extends keyof MembroRequest>(campo: K, valor: MembroRequest[K]) {
    setForm(prev => ({ ...prev, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nome?.trim()) { setErro('O nome é obrigatório.'); setAba('pessoal'); return; }

    setLoading(true);
    setErro('');
    setSucesso('');

    try {
      if (isEdicao) {
        await membroApi.atualizar(Number(id), form);
        setSucesso('Membro atualizado com sucesso!');
      } else {
        const criado = await membroApi.criar(form);
        setSucesso('Membro cadastrado com sucesso!');
        setTimeout(() => navigate(`/membros/${criado.id}`), 1200);
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErro(msg ?? 'Erro ao salvar. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  if (loadingDados) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Carregando...</div>;
  }

  return (
    <div style={{ padding: '24px', maxWidth: '820px', margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/membros')} style={btnVoltar}>← Voltar</button>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#111827' }}>
          {isEdicao ? 'Editar Membro' : 'Novo Membro'}
        </h1>
      </div>

      {/* Abas */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid #e5e7eb', paddingBottom: 0 }}>
        {(Object.keys(ABA_LABELS) as Aba[]).map(a => (
          <button
            key={a}
            type="button"
            onClick={() => setAba(a)}
            style={{
              padding: '8px 14px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: aba === a ? 700 : 400,
              color: aba === a ? '#4338ca' : '#6b7280',
              borderBottom: aba === a ? '2px solid #4338ca' : '2px solid transparent',
              marginBottom: '-1px',
            }}
          >
            {ABA_LABELS[a]}
          </button>
        ))}
      </div>

      {/* Alertas */}
      {erro && <div style={alertErro}>{erro}</div>}
      {sucesso && <div style={alertSucesso}>{sucesso}</div>}

      <form onSubmit={handleSubmit}>

        {/* ── ABA: Dados Pessoais ─────────────────────────────────── */}
        {aba === 'pessoal' && (
          <div style={section}>
            <div style={grid2}>
              <Campo label="Nome completo *">
                <input style={input} value={form.nome ?? ''} onChange={e => set('nome', e.target.value)} />
              </Campo>
              <Campo label="Nome social">
                <input style={input} value={form.nomeSocial ?? ''} onChange={e => set('nomeSocial', e.target.value)} />
              </Campo>
              <Campo label="CPF">
                <input style={input} value={form.cpf ?? ''} onChange={e => set('cpf', e.target.value)} placeholder="000.000.000-00" />
              </Campo>
              <Campo label="RG">
                <input style={input} value={form.rg ?? ''} onChange={e => set('rg', e.target.value)} />
              </Campo>
              <Campo label="Data de nascimento">
                <input type="date" style={input} value={form.dataNascimento ?? ''} onChange={e => set('dataNascimento', e.target.value)} />
              </Campo>
              <Campo label="Sexo">
                <select style={input} value={form.sexo ?? ''} onChange={e => set('sexo', e.target.value as Sexo || undefined)}>
                  <option value="">Selecionar...</option>
                  <option value="MASCULINO">Masculino</option>
                  <option value="FEMININO">Feminino</option>
                </select>
              </Campo>
              <Campo label="Estado civil">
                <select style={input} value={form.estadoCivil ?? ''} onChange={e => set('estadoCivil', e.target.value as EstadoCivil || undefined)}>
                  <option value="">Selecionar...</option>
                  <option value="SOLTEIRO">Solteiro(a)</option>
                  <option value="CASADO">Casado(a)</option>
                  <option value="DIVORCIADO">Divorciado(a)</option>
                  <option value="VIUVO">Viúvo(a)</option>
                  <option value="UNIAO_ESTAVEL">União estável</option>
                  <option value="SEPARADO">Separado(a)</option>
                </select>
              </Campo>
              <Campo label="Profissão">
                <input style={input} value={form.profissao ?? ''} onChange={e => set('profissao', e.target.value)} />
              </Campo>
              <Campo label="Naturalidade">
                <input style={input} value={form.naturalidade ?? ''} onChange={e => set('naturalidade', e.target.value)} />
              </Campo>
              <Campo label="Nacionalidade">
                <input style={input} value={form.nacionalidade ?? 'Brasileira'} onChange={e => set('nacionalidade', e.target.value)} />
              </Campo>
              <Campo label="Status">
                <select style={input} value={form.status ?? 'ATIVO'} onChange={e => set('status', e.target.value as StatusMembro)}>
                  <option value="ATIVO">Ativo</option>
                  <option value="VISITANTE">Visitante</option>
                  <option value="INATIVO">Inativo</option>
                  <option value="TRANSFERIDO">Transferido</option>
                </select>
              </Campo>
            </div>
            <Campo label="Observações">
              <textarea
                style={{ ...input, height: 80, resize: 'vertical' }}
                value={form.observacoes ?? ''}
                onChange={e => set('observacoes', e.target.value)}
              />
            </Campo>
          </div>
        )}

        {/* ── ABA: Contato e Endereço ─────────────────────────────── */}
        {aba === 'contato' && (
          <div style={section}>
            <h3 style={sectionTitle}>Contato</h3>
            <div style={grid2}>
              <Campo label="E-mail">
                <input type="email" style={input} value={form.email ?? ''} onChange={e => set('email', e.target.value)} />
              </Campo>
              <Campo label="Celular">
                <input style={input} value={form.celular ?? ''} onChange={e => set('celular', e.target.value)} placeholder="(00) 00000-0000" />
              </Campo>
              <Campo label="Telefone fixo">
                <input style={input} value={form.telefone ?? ''} onChange={e => set('telefone', e.target.value)} placeholder="(00) 0000-0000" />
              </Campo>
            </div>

            <h3 style={{ ...sectionTitle, marginTop: 24 }}>Endereço</h3>
            <div style={grid2}>
              <Campo label="CEP">
                <input style={input} value={form.cep ?? ''} onChange={e => set('cep', e.target.value)} placeholder="00000-000" />
              </Campo>
              <Campo label="Logradouro">
                <input style={input} value={form.logradouro ?? ''} onChange={e => set('logradouro', e.target.value)} />
              </Campo>
              <Campo label="Número">
                <input style={input} value={form.numero ?? ''} onChange={e => set('numero', e.target.value)} />
              </Campo>
              <Campo label="Complemento">
                <input style={input} value={form.complemento ?? ''} onChange={e => set('complemento', e.target.value)} />
              </Campo>
              <Campo label="Bairro">
                <input style={input} value={form.bairro ?? ''} onChange={e => set('bairro', e.target.value)} />
              </Campo>
              <Campo label="Cidade">
                <input style={input} value={form.cidade ?? ''} onChange={e => set('cidade', e.target.value)} />
              </Campo>
              <Campo label="Estado (UF)">
                <input style={input} value={form.estado ?? ''} onChange={e => set('estado', e.target.value)} maxLength={2} placeholder="SP" />
              </Campo>
            </div>
          </div>
        )}

        {/* ── ABA: Histórico Espiritual ───────────────────────────── */}
        {aba === 'espiritual' && (
          <div style={section}>
            <div style={grid2}>
              <Campo label="Data de conversão">
                <input type="date" style={input} value={form.dataConversao ?? ''} onChange={e => set('dataConversao', e.target.value)} />
              </Campo>
              <Campo label="Batismo nas águas">
                <input type="date" style={input} value={form.dataBatismoAgua ?? ''} onChange={e => set('dataBatismoAgua', e.target.value)} />
              </Campo>
              <Campo label="Batismo no Espírito Santo">
                <input type="date" style={input} value={form.dataBatismoEspirito ?? ''} onChange={e => set('dataBatismoEspirito', e.target.value)} />
              </Campo>
              <Campo label="Data de ingresso na igreja">
                <input type="date" style={input} value={form.dataIngresso ?? ''} onChange={e => set('dataIngresso', e.target.value)} />
              </Campo>
              <Campo label="Forma de ingresso">
                <select style={input} value={form.formaIngresso ?? ''} onChange={e => set('formaIngresso', e.target.value as FormaIngresso || undefined)}>
                  <option value="">Selecionar...</option>
                  <option value="BATISMO">Batismo</option>
                  <option value="TRANSFERENCIA">Transferência</option>
                  <option value="ACLAMACAO">Aclamação</option>
                  <option value="RESTAURACAO">Restauração</option>
                </select>
              </Campo>
            </div>
          </div>
        )}

        {/* ── ABA: Vínculo Familiar ────────────────────────────────── */}
        {aba === 'familiar' && (
          <div style={section}>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>
              Informe o ID do responsável e do cônjuge se este membro fizer parte de uma família já cadastrada.
            </p>
            <div style={grid2}>
              <Campo label="ID do Responsável (chefe de família)">
                <input
                  type="number"
                  style={input}
                  value={form.responsavelId ?? ''}
                  onChange={e => set('responsavelId', e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Ex: 1"
                />
              </Campo>
              <Campo label="Relação com o responsável">
                <select style={input} value={form.tipoVinculo ?? ''} onChange={e => set('tipoVinculo', (e.target.value as any) || undefined)}>
                  <option value="">Selecionar...</option>
                  <option value="CONJUGE">Cônjuge</option>
                  <option value="FILHO">Filho</option>
                  <option value="FILHA">Filha</option>
                  <option value="PAI">Pai</option>
                  <option value="MAE">Mãe</option>
                  <option value="IRMAO">Irmão</option>
                  <option value="IRMA">Irmã</option>
                  <option value="AVO">Avó/Avô</option>
                  <option value="NETO">Neto/Neta</option>
                  <option value="OUTRO">Outro</option>
                </select>
              </Campo>
              <Campo label="ID do Cônjuge">
                <input
                  type="number"
                  style={input}
                  value={form.conjugeId ?? ''}
                  onChange={e => set('conjugeId', e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Ex: 2"
                />
              </Campo>
            </div>
          </div>
        )}

        {/* ── Ações ─────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button type="submit" disabled={loading} style={btnPrimary}>
            {loading ? 'Salvando...' : isEdicao ? 'Salvar alterações' : 'Cadastrar membro'}
          </button>
          <button type="button" onClick={() => navigate('/membros')} style={btnSecondary}>
            Cancelar
          </button>
        </div>

      </form>
    </div>
  );
}

// ── Componente auxiliar de campo ─────────────────────────────────────────────

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

// ── Estilos ──────────────────────────────────────────────────────────────────

const section: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: 10,
  padding: '24px',
};

const sectionTitle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: '#4338ca',
  margin: '0 0 16px',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const grid2: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '16px',
  marginBottom: '16px',
};

const input: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

const btnPrimary: React.CSSProperties = {
  padding: '10px 24px',
  background: '#4338ca',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14,
};

const btnSecondary: React.CSSProperties = {
  padding: '10px 24px',
  background: '#fff',
  color: '#374151',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  cursor: 'pointer',
  fontSize: 14,
};

const btnVoltar: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#4338ca',
  cursor: 'pointer',
  fontWeight: 500,
  fontSize: 14,
  padding: '4px 0',
};

const alertErro: React.CSSProperties = {
  background: '#fee2e2',
  color: '#991b1b',
  padding: '12px 16px',
  borderRadius: 8,
  marginBottom: 16,
  fontSize: 14,
};

const alertSucesso: React.CSSProperties = {
  background: '#dcfce7',
  color: '#166534',
  padding: '12px 16px',
  borderRadius: 8,
  marginBottom: 16,
  fontSize: 14,
};
