import React, { useMemo, useRef, useState } from "react";
import { Send } from "lucide-react";
import { api, type NpsConfig, type NpsQuemVe, type NpsTempoEnvio } from "../lib/api";
import { navigate } from "../lib/router";
import "../styles/nps-config.css";

/**
 * Configurações > Pesquisa de satisfação (NPS) (PULSO-NPS-01, tela T6; R4, R31 a R33).
 * Lê e salva por API1/API2; o teste vai por API3 ao telefone do Meu perfil (ADR8).
 * O consentimento é sempre exigido (RN41): a caixa vem marcada e travada.
 */

const VARIAVEIS = ["{paciente}", "{profissional}", "{clinica}", "{link}"] as const;
const TEMPOS: Array<{ v: NpsTempoEnvio; label: string }> = [
  { v: 30, label: "30 min" },
  { v: 120, label: "2 horas" },
  { v: 1440, label: "24 horas" },
];
const QUEM_VE: Array<{ v: NpsQuemVe; label: string; hint: string }> = [
  { v: "gestao_e_profissional", label: "Gestão e profissional avaliado", hint: "Cada profissional vê só o que falaram dele." },
  { v: "toda_equipe", label: "Toda a equipe", hint: "Recepção e todos os profissionais veem todos os comentários." },
];

type Form = Pick<NpsConfig, "ativo" | "tempoEnvioMin" | "intervaloDias" | "validadeDias" | "googleAtivo" | "googleLink" | "quemVeComentarios" | "textoMensagem">;

const formDe = (c: NpsConfig): Form => ({
  ativo: c.ativo,
  tempoEnvioMin: c.tempoEnvioMin,
  intervaloDias: c.intervaloDias,
  validadeDias: c.validadeDias,
  googleAtivo: c.googleAtivo,
  googleLink: c.googleLink,
  quemVeComentarios: c.quemVeComentarios,
  textoMensagem: c.textoMensagem,
});

/** Conta caracteres como o servidor (emoji conta um). */
const contar = (t: string) => [...t].length;

const fmtAlteracao = (iso: string | null, quem?: string) => {
  if (!iso) return "Ainda não salva: valem os padrões do Pulso.";
  const d = new Date(iso);
  const dia = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(x);
  const hora = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(d);
  const quando =
    dia(d) === dia(new Date())
      ? `hoje, ${hora}`
      : `${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(d)}, ${hora}`;
  return `Última alteração: ${quando}${quem ? `, por ${quem}` : ""}.`;
};

const Interruptor: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }> = ({ checked, onChange, label, id }) => (
  <label className="wa-switch nps-sw">
    <input id={id} type="checkbox" role="switch" aria-checked={checked} checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span aria-hidden="true" />
    <span className="sr-only">{label}</span>
  </label>
);

export const NpsConfigPanel: React.FC<{
  config: NpsConfig;
  clinicName: string;
  onSaved: (c: NpsConfig) => void;
}> = ({ config, clinicName, onSaved }) => {
  const [form, setForm] = useState<Form>(() => formDe(config));
  const [salvando, setSalvando] = useState(false);
  const [testando, setTestando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; text: string } | null>(null);
  const textoRef = useRef<HTMLTextAreaElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const total = contar(form.textoMensagem);
  const limite = config.limiteCaracteres || 600;

  const inserir = (v: string) => {
    const el = textoRef.current;
    const t = form.textoMensagem;
    const ini = el ? el.selectionStart : t.length;
    const fim = el ? el.selectionEnd : t.length;
    const novo = t.slice(0, ini) + v + t.slice(fim);
    set("textoMensagem", novo);
    window.requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(ini + v.length, ini + v.length);
    });
  };

  const host = typeof window !== "undefined" ? window.location.host : "pulso.clinic";
  const previa = useMemo(() => {
    const valores: Record<string, string> = {
      "{paciente}": "Mariana",
      "{profissional}": "a Dra. Helena",
      "{clinica}": clinicName || "a clínica",
    };
    const partes = form.textoMensagem.split("{link}");
    return partes.map((p, i) => (
      <React.Fragment key={i}>
        {p.replace(/\{paciente\}|\{profissional\}|\{clinica\}/g, (m) => valores[m])}
        {i < partes.length - 1 && <span className="nps-lnk">{`${host}/n/8F2K`}</span>}
      </React.Fragment>
    ));
  }, [form.textoMensagem, clinicName, host]);

  const salvar = async () => {
    setSalvando(true);
    setAviso(null);
    try {
      const r = await api.nps.salvarConfiguracoes(form);
      onSaved(r.config);
      setForm(formDe(r.config));
      setAviso({
        ok: true,
        text: r.canceladas > 0 ? `Configuração salva. ${r.canceladas} pesquisa(s) agendada(s) cancelada(s).` : "Configuração salva.",
      });
    } catch (e) {
      setAviso({ ok: false, text: e instanceof Error ? e.message : "Não deu para salvar." });
    } finally {
      setSalvando(false);
    }
  };

  const enviarTeste = async () => {
    setTestando(true);
    setAviso(null);
    try {
      const r = await api.nps.enviarTeste({ textoMensagem: form.textoMensagem });
      setAviso({ ok: true, text: `Teste enviado para ${r.telefone}.` });
    } catch (e) {
      setAviso({ ok: false, text: e instanceof Error ? e.message : "Não deu para enviar o teste." });
    } finally {
      setTestando(false);
    }
  };

  const semTelefone = !config.usuarioTemTelefone;

  return (
    <div className="nps-cfg">
      <div className="nps-cfg-body">
        <div className="nps-col">
          <div className="nps-row">
            <div>
              <span className="nps-lbl" id="nps-ativo-l">Enviar pesquisa depois da consulta</span>
              <span className="nps-hint">Dispara quando a recepção ou o profissional marca “Realizada”.</span>
            </div>
            <Interruptor checked={form.ativo} onChange={(v) => set("ativo", v)} label="Enviar pesquisa depois da consulta" id="nps-ativo" />
          </div>
          <div className="nps-row">
            <label htmlFor="nps-tempo">
              <span className="nps-lbl">Enviar após</span>
              <span className="nps-hint">Contado a partir da consulta realizada.</span>
            </label>
            <select id="nps-tempo" className="input nps-select" value={form.tempoEnvioMin} onChange={(e) => set("tempoEnvioMin", Number(e.target.value) as NpsTempoEnvio)}>
              {TEMPOS.map((t) => (
                <option key={t.v} value={t.v}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="nps-row">
            <label htmlFor="nps-intervalo">
              <span className="nps-lbl">Não enviar de novo para o mesmo paciente por</span>
              <span className="nps-hint">Evita cansar quem vem toda semana.</span>
            </label>
            <span className="nps-num">
              <input id="nps-intervalo" className="input" type="number" min={1} max={365} value={form.intervaloDias} onChange={(e) => set("intervaloDias", Number(e.target.value))} />
              dias
            </span>
          </div>
          <div className="nps-row">
            <label htmlFor="nps-validade">
              <span className="nps-lbl">Link expira em</span>
              <span className="nps-hint">Depois disso a página mostra “pesquisa encerrada”.</span>
            </label>
            <span className="nps-num">
              <input id="nps-validade" className="input" type="number" min={1} max={365} value={form.validadeDias} onChange={(e) => set("validadeDias", Number(e.target.value))} />
              dias
            </span>
          </div>

          <label className="nps-lock">
            <input type="checkbox" className="nps-cb" checked disabled aria-describedby="nps-lock-d" />
            <span>
              <span className="nps-lbl">
                Só para pacientes com consentimento de comunicação <span className="nps-lgpd">Exigido pela LGPD</span>
              </span>
              <span className="nps-hint" id="nps-lock-d">
                Sempre ligado: a lei só permite mensagens a quem autorizou contato. Pacientes sem consentimento ficam de fora e aparecem no relatório.
              </span>
            </span>
          </label>

          <div className="nps-row nps-row-google">
            <div>
              <span className="nps-lbl">Pedir avaliação no Google para notas 9 e 10</span>
              <span className="nps-hint">Mostra o botão “Avaliar no Google” na página de agradecimento.</span>
            </div>
            <Interruptor checked={form.googleAtivo} onChange={(v) => set("googleAtivo", v)} label="Pedir avaliação no Google para notas 9 e 10" />
          </div>
          <div className="nps-sub-field">
            <label htmlFor="nps-google">Link da página da clínica no Google</label>
            <input
              id="nps-google"
              className="input"
              type="url"
              placeholder="https://g.page/r/…/review"
              value={form.googleLink}
              disabled={!form.googleAtivo}
              onChange={(e) => set("googleLink", e.target.value)}
            />
          </div>

          <fieldset className="nps-quem">
            <legend>Quem vê os comentários</legend>
            <div className="nps-radios">
              {QUEM_VE.map((q) => (
                <label key={q.v} className={`nps-radio${form.quemVeComentarios === q.v ? " sel" : ""}`}>
                  <input type="radio" name="nps-quem" value={q.v} checked={form.quemVeComentarios === q.v} onChange={() => set("quemVeComentarios", q.v)} />
                  <span>
                    {q.label}
                    <span className="nps-hint">{q.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="nps-col nps-msg">
          <label className="nps-msg-title" htmlFor="nps-texto">
            Texto da mensagem no WhatsApp
          </label>
          <div className="nps-vars">
            Inserir variável:
            {VARIAVEIS.map((v) => (
              <button key={v} type="button" className="nps-var" onClick={() => inserir(v)}>
                {v}
              </button>
            ))}
          </div>
          <textarea id="nps-texto" ref={textoRef} className="nps-texto" value={form.textoMensagem} onChange={(e) => set("textoMensagem", e.target.value)} />
          <div className="nps-count">
            <span>{"{link}"} é obrigatório.</span>
            <span className={total > limite ? "nps-excedeu" : undefined} aria-live="polite">
              {total} de {limite} caracteres
            </span>
          </div>
          <p className="nps-msg-title">Prévia</p>
          <div className="nps-preview" aria-label="Prévia da mensagem no WhatsApp">
            <div className="nps-wa-bar">
              <span className="nps-wa-av" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1f56ff">
                  <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.8 0 5.9 3.8 4.4 7.3C19.5 16.4 12 21 12 21z" />
                </svg>
              </span>
              <span>
                <b>{clinicName || "Clínica"}</b>
                <span>conta comercial</span>
              </span>
            </div>
            <div className="nps-wa-chat">
              <span className="nps-day">HOJE</span>
              <div className="nps-bubble">
                {previa}
                <span className="nps-meta">13:42</span>
              </div>
            </div>
          </div>
          <p className="nps-prev-note">Exemplo com Mariana A., consulta de hoje às 11:40 com a Dra. Helena.</p>
        </div>
      </div>

      {aviso && (
        <div className={`wa-notice wa-notice-${aviso.ok ? "ok" : "err"} nps-aviso`} role={aviso.ok ? "status" : "alert"}>
          {aviso.text}
        </div>
      )}

      <div className="nps-foot">
        <p>{fmtAlteracao(config.updatedAt, config.updatedByName)}</p>
        <div className="nps-acts">
          {semTelefone && (
            <span className="nps-dica" id="nps-teste-dica">
              Cadastre seu telefone no seu{" "}
              <a
                href="/admin/meu-perfil"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/admin/meu-perfil");
                }}
              >
                perfil
              </a>
            </span>
          )}
          <button
            type="button"
            className="btn nps-btn-sec"
            disabled={semTelefone || testando}
            title={semTelefone ? "Cadastre seu telefone no seu perfil" : undefined}
            aria-describedby={semTelefone ? "nps-teste-dica" : undefined}
            onClick={() => void enviarTeste()}
          >
            <Send size={16} /> {testando ? "Enviando…" : "Enviar teste para meu WhatsApp"}
          </button>
          <button type="button" className="btn btn-primary" disabled={salvando} onClick={() => void salvar()}>
            {salvando ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
};
