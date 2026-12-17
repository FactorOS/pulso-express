/**
 * NPS (PULSO-NPS-01): envio da pesquisa pelo WhatsApp (parte 1).
 * A base comum deixa as duas funções que o servidor já chama; a parte 1 preenche varrerEnvios
 * (elegibilidade, reivindicação por UPDATE condicional, mensagem com as 4 variáveis e motivos de
 * não enviada; ADR12) e acrescenta o gancho onAppointmentStatusChanged (ADR13).
 */

/** Uma passada da varredura. Com relógio injetado nos testes. */
export async function varrerEnvios(_db, _wa, _agora = new Date()) {
  return { processadas: 0 };
}

/** Varredura a cada 60 s, iniciada no bloco isDirectRun de server/index.mjs (ADR12). */
export function iniciarVarreduraNps(db, wa, { intervaloMs = 60_000, agora = () => new Date(), log = console } = {}) {
  let rodando = false;
  const timer = setInterval(async () => {
    if (rodando) return;
    rodando = true;
    try {
      await varrerEnvios(db, wa, agora());
    } catch (err) {
      log?.warn?.("[pulso] Varredura do NPS:", err?.message || err);
    } finally {
      rodando = false;
    }
  }, intervaloMs);
  timer.unref?.();
  return () => clearInterval(timer);
}
