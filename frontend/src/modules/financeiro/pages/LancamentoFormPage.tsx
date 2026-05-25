import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type {
  Anexo,
  CategoriaFinanceira,
  CentroCusto,
  TipoLancamento,
  FormaPagamento,
  StatusLancamento,
  TipoDocumento,
} from '../types/financeiro.types';
import { FORMA_PAGAMENTO_LABELS, TIPO_DOCUMENTO_LABELS } from '../types/financeiro.types';

export default function LancamentoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdicao = Boolean(id);

  // ── Campos do formulário ──────────────────────────────────────────────────
  const [tipo, setTipo]                     = useState<TipoLancamento>('RECEITA');
  const [descricao, setDescricao]           = useState('');
  const [valor, setValor]                   = useState('');
  const [dataLancamento, setDataLancamento] = useState(new Date().toISOString().split('T')[0]);
  const [categoriaId, setCategoriaId]       = useState('');
  const [membroId, setMembroId]             = useState('');
  const [centroCustoId, setCentroCustoId]   = useState('');
  const [tipoDocumento, setTipoDocumento]   = useState<TipoDocumento>('SEM_DOCUMENTO');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('DINHEIRO');
  const [status, setStatus]                 = useState<StatusLancamento>('CONFIRMADO');
  const [observacoes, setObservacoes]       = useState('');

  const [categorias, setCategorias]         = useState<CategoriaFinanceira[]>([]);
  const [centrosCusto, setCentrosCusto]     = useState<CentroCusto[]>([]);
  const [loading, setLoading]               = useState(false);
  const [salvando, setSalvando]             = useState(false);
  const [erro, setErro]                     = useState('');

  // ── Anexos ────────────────────────────────────────────────────────────────
  const [anexos, setAnexos]                 = useState<Anexo[]>([]);
  const [uploadingAnexo, setUploadingAnexo] = useState(false);
  const [erroAnexo, setErroAnexo]           = useState('');

  // Carrega centros de custo uma vez
  useEffect(() => {
    financeiroApi.listarCentrosCusto().then(setCentrosCusto).catch(() => {});
  }, []);

  // Carrega categorias filtradas por tipo
  useEffect(() => {
    financeiroApi.listarCategorias(tipo).then(setCategorias).catch(() => {});
    setCategoriaId(''); // limpa seleção ao trocar tipo
  }, [tipo]);

  // Carrega anexos ao editar
  const carregarAnexos = () => {
    if (!isEdicao) return;
    financeiroApi.listarAnexos(Number(id)).then(setAnexos).catch(() => {});
  };

  useEffect(() => { carregarAnexos(); }, [id]);

  const handleUploadAnexo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErroAnexo('');
    setUploadingAnexo(true);
    try {
      await financeiroApi.uploadAnexo(Number(id), file);
      carregarAnexos();
    } catch {
      setErroAnexo('Erro ao fazer upload do arquivo.');
    } finally {
      setUploadingAnexo(false);
      e.target.value = '';
    }
  };

  const handleExcluirAnexo = async (anexoId: number) => {
    if (!confirm('Deseja excluir este anexo?')) return;
    try {
      await financeiroApi.excluirAnexo(Number(id), anexoId);
      carregarAnexos();
    } catch {
      setErroAnexo('Erro ao excluir anexo.');
    }
  };

  // Carrega dados ao editar
  useEffect(() => {
    if (!isEdicao) return;
    setLoading(true);
    financeiroApi.buscarPorId(Number(id))
      .then(l => {
        setTipo(l.tipo);
        setDescricao(l.descricao);
        setValor(String(l.valor));
        setDataLancamento(l.dataLancamento);
        setCategoriaId(String(l.categoriaId));
        setMembroId(l.membroId ? String(l.membroId) : '');
        setCentroCustoId(l.centroCustoId ? String(l.centroCustoId) : '');
        setTipoDocumento(l.tipoDocumento ?? 'SEM_DOCUMENTO');
        setNumeroDocumento(l.numeroDocumento ?? '');
        setFormaPagamento(l.formaPagamento);
        setStatus(l.status);
        setObservacoes(l.observacoes ?? '');
      })
      .catch(() => setErro('Erro ao carregar lançamento.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');

    if (!categoriaId) { setErro('Selecione uma categoria.'); return; }
    if (!valor || Number(valor) <= 0) { setErro('Informe um valor válido.'); return; }

    const dto = {
      tipo,
      descricao,
      valor: Number(valor),
      dataLancamento,
      categoriaId: Number(categoriaId),
      membroId: membroId ? Number(membroId) : undefined,
      centroCustoId: centroCustoId ? Number(centroCustoId) : undefined,
      tipoDocumento,
      numeroDocumento: numeroDocumento || undefined,
      formaPagamento,
      status,
      observacoes: observacoes || undefined,
    };

    setSalvando(true);
    try {
      if (isEdicao) {
        await financeiroApi.atualizar(Number(id), dto);
      } else {
        await financeiroApi.criar(dto);
      }
      navigate('/financeiro');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data || 'Erro ao salvar lançamento.';
      setErro(typeof msg === 'string' ? msg : 'Erro ao salvar.');
    } finally {
      setSalvando(false);
    }
  }

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Carregando...</div>;
  }

  const categsFiltradas = categorias.filter(c => c.tipo === tipo && c.ativa);
  // Mostra campo número do documento apenas quando tipo não é SEM_DOCUMENTO
  const exibeNumeroDoc = tipoDocumento !== 'SEM_DOCUMENTO';

  return (
    <div style={{ padding: 24, maxWidth: 640, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ marginBottom: 24 }}>
        <button onClick={() => navigate('/financeiro')} style={btnVoltar}>← Voltar</button>
        <h1 style={{ margin: '12px 0 4px', fontSize: 22, fontWeight: 700, color: '#111827' }}>
          {isEdicao ? 'Editar Lançamento' : 'Novo Lançamento'}
        </h1>
        <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
          {isEdicao ? 'Altere os dados e salve.' : 'Registre uma receita ou despesa.'}
        </p>
      </div>

      {erro && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontSize: 14 }}>
          {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

        {/* Tipo */}
        <div>
          <label style={labelStyle}>Tipo *</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['RECEITA', 'DESPESA'] as TipoLancamento[]).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTipo(t)}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: '2px solid',
                  borderColor: tipo === t ? (t === 'RECEITA' ? '#16a34a' : '#dc2626') : '#d1d5db',
                  borderRadius: 8,
                  background: tipo === t ? (t === 'RECEITA' ? '#dcfce7' : '#fee2e2') : '#fff',
                  color: tipo === t ? (t === 'RECEITA' ? '#15803d' : '#b91c1c') : '#6b7280',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                {t === 'RECEITA' ? '↑ Receita' : '↓ Despesa'}
              </button>
            ))}
          </div>
        </div>

        {/* Descrição */}
        <div>
          <label style={labelStyle}>Descrição *</label>
          <input
            type="text"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            required
            placeholder="Ex: Dízimo de maio, Conta de luz..."
            style={inputStyle}
          />
        </div>

        {/* Valor + Data */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label style={labelStyle}>Valor (R$) *</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={valor}
              onChange={e => setValor(e.target.value)}
              required
              placeholder="0,00"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Data *</label>
            <input
              type="date"
              value={dataLancamento}
              onChange={e => setDataLancamento(e.target.value)}
              required
              style={inputStyle}
            />
          </div>
        </div>

        {/* Categoria */}
        <div>
          <label style={labelStyle}>Categoria *</label>
          <select
            value={categoriaId}
            onChange={e => setCategoriaId(e.target.value)}
            required
            style={inputStyle}
          >
            <option value="">Selecione...</option>
            {categsFiltradas.map(c => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>

        {/* Centro de Custo */}
        <div>
          <label style={labelStyle}>
            Centro de Custo <span style={{ color: '#9ca3af', fontWeight: 400 }}>(opcional)</span>
          </label>
          <select
            value={centroCustoId}
            onChange={e => setCentroCustoId(e.target.value)}
            style={inputStyle}
          >
            <option value="">Nenhum</option>
            {centrosCusto.map(cc => (
              <option key={cc.id} value={cc.id}>{cc.nome}</option>
            ))}
          </select>
        </div>

        {/* Membro (opcional) */}
        <div>
          <label style={labelStyle}>
            ID do Membro <span style={{ color: '#9ca3af', fontWeight: 400 }}>(opcional — para dízimos/ofertas)</span>
          </label>
          <input
            type="number"
            value={membroId}
            onChange={e => setMembroId(e.target.value)}
            placeholder="Ex: 1"
            style={inputStyle}
          />
        </div>

        {/* Forma de pagamento + Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label style={labelStyle}>Forma de Pagamento</label>
            <select
              value={formaPagamento}
              onChange={e => setFormaPagamento(e.target.value as FormaPagamento)}
              style={inputStyle}
            >
              {(Object.entries(FORMA_PAGAMENTO_LABELS) as [FormaPagamento, string][]).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as StatusLancamento)}
              style={inputStyle}
            >
              <option value="CONFIRMADO">Confirmado</option>
              <option value="PENDENTE">Pendente</option>
            </select>
          </div>
        </div>

        {/* Tipo de Documento + Número do Documento */}
        <div style={{ display: 'grid', gridTemplateColumns: exibeNumeroDoc ? '1fr 1fr' : '1fr', gap: 14 }}>
          <div>
            <label style={labelStyle}>Tipo de Documento</label>
            <select
              value={tipoDocumento}
              onChange={e => setTipoDocumento(e.target.value as TipoDocumento)}
              style={inputStyle}
            >
              {(Object.entries(TIPO_DOCUMENTO_LABELS) as [TipoDocumento, string][]).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          {exibeNumeroDoc && (
            <div>
              <label style={labelStyle}>Número do Documento</label>
              <input
                type="text"
                value={numeroDocumento}
                onChange={e => setNumeroDocumento(e.target.value)}
                placeholder="Ex: NF-001, REC-2024-0001"
                style={inputStyle}
              />
            </div>
          )}
        </div>

        {/* Observações */}
        <div>
          <label style={labelStyle}>Observações</label>
          <textarea
            value={observacoes}
            onChange={e => setObservacoes(e.target.value)}
            rows={3}
            placeholder="Informações adicionais..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        {/* ── Anexos (apenas na edição) ─────────────────────────────────────── */}
        {isEdicao && (
          <div style={{
            border: '1px solid #e2e8f0', borderRadius: 10, padding: 18,
            background: '#f8fafc',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: '#374151' }}>
                📎 Comprovantes / Anexos
              </span>
              <label style={{
                padding: '6px 14px', background: '#4338ca', color: '#fff',
                borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                opacity: uploadingAnexo ? 0.6 : 1,
              }}>
                {uploadingAnexo ? 'Enviando...' : '+ Adicionar'}
                <input
                  type="file"
                  style={{ display: 'none' }}
                  onChange={handleUploadAnexo}
                  disabled={uploadingAnexo}
                  accept="image/*,application/pdf,.xlsx,.xls,.doc,.docx"
                />
              </label>
            </div>

            {erroAnexo && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 6,
                padding: '8px 12px', color: '#dc2626', fontSize: 13, marginBottom: 10,
              }}>
                {erroAnexo}
              </div>
            )}

            {anexos.length === 0 ? (
              <p style={{ fontSize: 13, color: '#94a3b8', margin: 0, textAlign: 'center', padding: '12px 0' }}>
                Nenhum anexo. Clique em "Adicionar" para enviar comprovantes.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {anexos.map(anx => (
                  <div key={anx.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: '#fff', borderRadius: 8, padding: '10px 14px',
                    border: '1px solid #e2e8f0',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 18 }}>
                        {anx.contentType?.includes('pdf') ? '📄' :
                         anx.contentType?.includes('image') ? '🖼️' : '📎'}
                      </span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>
                          {anx.nomeArquivo}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          {anx.tamanho ? `${(anx.tamanho / 1024).toFixed(1)} KB` : ''}
                          {anx.uploadEm ? ` · ${new Date(anx.uploadEm).toLocaleDateString('pt-BR')}` : ''}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <a
                        href={financeiroApi.downloadAnexoUrl(Number(id), anx.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: '4px 12px', borderRadius: 6, border: '1px solid #e2e8f0',
                          background: '#fff', color: '#374151', fontSize: 12, fontWeight: 500,
                          textDecoration: 'none', cursor: 'pointer',
                        }}
                      >
                        Baixar
                      </a>
                      <button
                        type="button"
                        onClick={() => handleExcluirAnexo(anx.id)}
                        style={{
                          padding: '4px 10px', borderRadius: 6, border: '1px solid #fca5a5',
                          background: '#fff', color: '#dc2626', fontSize: 12, cursor: 'pointer',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Botões */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
          <button
            type="button"
            onClick={() => navigate('/financeiro')}
            disabled={salvando}
            style={btnSecondary}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            style={{ ...btnPrimary, opacity: salvando ? 0.7 : 1 }}
          >
            {salvando ? 'Salvando...' : isEdicao ? 'Salvar Alterações' : 'Registrar Lançamento'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 500,
  marginBottom: 6,
  color: '#374151',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '9px 12px',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
  background: '#fff',
};

const btnPrimary: React.CSSProperties = {
  padding: '9px 22px',
  background: '#4338ca',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14,
};

const btnSecondary: React.CSSProperties = {
  padding: '9px 22px',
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
  fontSize: 14,
  fontWeight: 500,
  padding: 0,
};
