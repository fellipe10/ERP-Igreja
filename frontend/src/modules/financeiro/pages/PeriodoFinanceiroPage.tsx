import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeiroApi } from '../api/financeiro.api';
import type { PeriodoFinanceiro } from '../types/financeiro.types';

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
               'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

function formatarCompetencia(c: string) {
  const [ano, mes] = c.split('-');
  return `${MESES[Number(mes) - 1]} ${ano}`;
}

function gerarUltimos12Meses(): string[] {
  const meses: string[] = [];
  const hoje = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    meses.push(`${ano}-${mes}`);
  }
  return meses;
}

export default function PeriodoFinanceiroPage() {
  const navigate = useNavigate();

  const [periodos, setPeriodos]         = useState<PeriodoFinanceiro[]>([]);
  const [loading, setLoading]           = useState(false);
  const [erro, setErro]                 = useState('');
  const [sucesso, setSucesso]           = useState('');
  const [confirmando, setConfirmando]   = useState<{ competencia: string; acao: 'fechar' | 'reabrir' } | null>(null);
  const [processando, setProcessando]   = useState(false);

  // Meses que devem aparecer (últimos 12 + qualquer período já registrado)
  const ultimos12 = gerarUltimos12Meses();

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setLoading(true);
    try {
      const data = await financeiroApi.listarPeriodos();
      setPeriodos(data);
    } catch {
      setErro('Erro ao carregar períodos.');
    } finally {
      setLoading(false);
    }
  }

  async function confirmarAcao() {
    if (!confirmando) return;
    setProcessando(true);
    setErro('');
    try {
      if (confirmando.acao === 'fechar') {
        await financeiroApi.fecharPeriodo(confirmando.competencia);
        setSucesso(`Período ${formatarCompetencia(confirmando.competencia)} fechado com sucesso.`);
      } else {
        await financeiroApi.reabrirPeriodo(confirmando.competencia);
        setSucesso(`Período ${formatarCompetencia(confirmando.competencia)} reaberto com sucesso.`);
      }
      setConfirmando(null);
      await carregar();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data || 'Erro ao processar.';
      setErro(typeof msg === 'string' ? msg : 'Erro ao processar.');
    } finally {
      setProcessando(false);
    }
  }

  // Monta mapa de competencia → período registrado
  const periodoMap = new Map(periodos.map(p => [p.competencia, p]));

  // Exibe os últimos 12 meses + períodos mais antigos que já foram registrados
  const periodosExtras = periodos
    .filter(p => !ultimos12.includes(p.competencia))
    .map(p => p.competencia)
    .sort((a, b) => b.localeCompare(a));

  const competenciasVisiveis = [...ultimos12, ...periodosExtras];

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ marginBottom: 24 }}>
        <button onClick={() => navigate('/financeiro')} style={btnVoltar}>← Voltar</button>
        <h1 style={{ margin: '12px 0 4px', fontSize: 22, fontWeight: 700, color: '#111827' }}>
          Fechamento de Períodos
        </h1>
        <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
          Períodos fechados não permitem criação, edição ou cancelamento de lançamentos.
        </p>
      </div>

      {/* Info box */}
      <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '12px 16px', marginBottom: 24, fontSize: 13, color: '#1e40af' }}>
        🔒 <strong>Fechar</strong> um período impede qualquer alteração nos lançamentos daquela competência.
        Apenas o <strong>Administrador</strong> pode fechar ou reabrir períodos.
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

      {loading ? (
        <p style={{ color: '#6b7280', textAlign: 'center', padding: 32 }}>Carregando...</p>
      ) : (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
          {competenciasVisiveis.map((comp, i) => {
            const periodo = periodoMap.get(comp);
            const fechado = periodo?.fechado === true;

            return (
              <div key={comp} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 20px',
                borderBottom: i < competenciasVisiveis.length - 1 ? '1px solid #f3f4f6' : 'none',
                background: fechado ? '#fafafa' : '#fff',
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: fechado ? '#6b7280' : '#111827' }}>
                    {fechado ? '🔒' : '📂'} {formatarCompetencia(comp)}
                    <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#9ca3af', marginLeft: 8 }}>
                      ({comp})
                    </span>
                  </div>
                  {fechado && periodo?.fechadoPor && (
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
                      Fechado por {periodo.fechadoPor}
                      {periodo.fechadoEm && (
                        <> em {new Date(periodo.fechadoEm).toLocaleDateString('pt-BR')}</>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 999,
                    background: fechado ? '#fee2e2' : '#dcfce7',
                    color: fechado ? '#b91c1c' : '#15803d',
                  }}>
                    {fechado ? 'FECHADO' : 'ABERTO'}
                  </span>

                  {!fechado ? (
                    <button
                      onClick={() => { setConfirmando({ competencia: comp, acao: 'fechar' }); setSucesso(''); setErro(''); }}
                      style={{ ...btnDanger, fontSize: 13 }}
                    >
                      Fechar Período
                    </button>
                  ) : (
                    <button
                      onClick={() => { setConfirmando({ competencia: comp, acao: 'reabrir' }); setSucesso(''); setErro(''); }}
                      style={{ ...btnSecondary, fontSize: 13 }}
                    >
                      Reabrir
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de confirmação */}
      {confirmando && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: '100%', maxWidth: 420 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700, color: '#111827' }}>
              {confirmando.acao === 'fechar' ? '🔒 Fechar Período' : '📂 Reabrir Período'}
            </h3>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>
              {confirmando.acao === 'fechar'
                ? `Tem certeza que deseja fechar o período de ${formatarCompetencia(confirmando.competencia)}? Nenhum lançamento poderá ser criado ou alterado nessa competência.`
                : `Tem certeza que deseja reabrir o período de ${formatarCompetencia(confirmando.competencia)}? Lançamentos voltarão a ser permitidos.`
              }
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmando(null)} disabled={processando} style={btnSecondary}>
                Cancelar
              </button>
              <button
                onClick={confirmarAcao}
                disabled={processando}
                style={{
                  ...btnPrimary,
                  background: confirmando.acao === 'fechar' ? '#dc2626' : '#4338ca',
                  opacity: processando ? 0.7 : 1,
                }}
              >
                {processando ? 'Processando...' : confirmando.acao === 'fechar' ? 'Confirmar Fechamento' : 'Confirmar Reabertura'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────
const btnPrimary: React.CSSProperties = { padding: '9px 20px', background: '#4338ca', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 };
const btnSecondary: React.CSSProperties = { padding: '9px 20px', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontSize: 14 };
const btnDanger: React.CSSProperties = { padding: '7px 16px', background: '#fff', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };
const btnVoltar: React.CSSProperties = { background: 'none', border: 'none', color: '#4338ca', cursor: 'pointer', fontSize: 14, fontWeight: 500, padding: 0 };
