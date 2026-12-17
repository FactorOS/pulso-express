import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { api, ApiError, type AdminContextResponse, type NpsPainel } from "../lib/api";
import { baseComentarios, montarQuery, PERIODO_PADRAO } from "../lib/nps-painel";
import { CabecalhoNps, CardsNps } from "../components/nps/CardsNps";
import { GraficoMeses, TabelaProfissionais } from "../components/nps/BlocosNps";
import { ComentariosRecentes } from "../components/nps/ComentariosNps";
import { VazioNps } from "../components/nps/VazioNps";
import "../styles/nps-painel.css";

export type EstadoPainel = "carregando" | "sucesso" | "erro" | "sem_permissao";

/**
 * O painel desenhado a partir do que API4 devolveu, sem buscar nada (renderizável no teste).
 */
export const PainelNpsVista: React.FC<{
  context: AdminContextResponse | null;
  painel: NpsPainel | null;
  estado: EstadoPainel;
  erro?: string;
  periodo: string;
  profissional: string;
  servico: string;
  agora?: Date;
  onPeriodo?: (v: string) => void;
  onProfissional?: (v: string) => void;
  onServico?: (v: string) => void;
}> = ({ context, painel, estado, erro, periodo, profissional, servico, agora, onPeriodo, onProfissional, onServico }) => {
  return (
    <section className="nps-painel" aria-labelledby="nps-titulo">
      <CabecalhoNps
        context={context}
        periodo={periodo}
        profissional={profissional}
        servico={servico}
        agora={agora}
        mostrarFiltros={!(estado === "sucesso" && painel?.vazio)}
        onPeriodo={onPeriodo}
        onProfissional={onProfissional}
        onServico={onServico}
      />
      {estado === "carregando" && (
        <div className="nps-estado" role="status" data-nps="carregando">
          <Loader2 size={18} className="rx-spin" aria-hidden="true" /> Carregando…
        </div>
      )}
      {estado === "sem_permissao" && (
        <div className="nps-estado nps-estado-erro" role="alert" data-nps="sem-permissao">
          Você não tem acesso ao painel Satisfação (NPS).
        </div>
      )}
      {estado === "erro" && (
        <div className="nps-estado nps-estado-erro" role="alert" data-nps="erro">
          {erro || "Não foi possível carregar o painel."}
        </div>
      )}
      {estado === "sucesso" && painel?.vazio && <VazioNps />}
      {estado === "sucesso" && painel && !painel.vazio && (
        <>
          <CardsNps painel={painel} periodo={periodo} />
          <section className="nps-faixa-dupla" aria-label="Evolução e profissionais">
            <GraficoMeses serie={painel.serie6Meses} />
            <TabelaProfissionais linhas={painel.porProfissional} context={context} />
          </section>
          <ComentariosRecentes
            base={baseComentarios(montarQuery(periodo, profissional, servico))}
            inicial={painel.comentarios}
            agora={agora}
          />
        </>
      )}
    </section>
  );
};

/** Painel Satisfação (NPS), seção nps do espaço gestão (tela T1), sobre API4. */
export const AdminNps: React.FC<{ context: AdminContextResponse | null }> = ({ context }) => {
  const [periodo, setPeriodo] = useState(PERIODO_PADRAO);
  const [profissional, setProfissional] = useState("");
  const [servico, setServico] = useState("");
  const [painel, setPainel] = useState<NpsPainel | null>(null);
  const [estado, setEstado] = useState<EstadoPainel>("carregando");
  const [erro, setErro] = useState("");
  const pedido = useRef(0);
  const query = useMemo(() => montarQuery(periodo, profissional, servico), [periodo, profissional, servico]);

  const carregar = useCallback(async () => {
    const meu = ++pedido.current;
    setEstado("carregando");
    try {
      const r = await api.nps.painel(query);
      if (meu !== pedido.current) return;
      setPainel(r);
      setEstado("sucesso");
    } catch (e) {
      if (meu !== pedido.current) return;
      if (e instanceof ApiError && e.status === 403) {
        setEstado("sem_permissao");
      } else {
        setErro(e instanceof Error && e.message ? e.message : "Não foi possível carregar o painel.");
        setEstado("erro");
      }
    }
  }, [query]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <PainelNpsVista
      context={context}
      painel={painel}
      estado={estado}
      erro={erro}
      periodo={periodo}
      profissional={profissional}
      servico={servico}
      onPeriodo={setPeriodo}
      onProfissional={setProfissional}
      onServico={setServico}
    />
  );
};
