#!/usr/bin/env python3
"""Gera o README.md e o evidencias.html de uma rodada de verificação.

Uso:
    python3 gera_evidencias.py <pasta-da-rodada> [--embutir]
    python3 gera_evidencias.py <pasta-da-rodada> --confere   (só confere; não escreve nem apaga nada)

Lê <pasta-da-rodada>/resultados.json (formato resultados-verificacao@1, ver
FORMATO-RESULTADOS.md), confere os dados e os arquivos de evidência e escreve,
na mesma pasta:

    README.md               para ler no GitHub
    evidencias.html         relatório completo, imagens por caminho relativo
    evidencias-completo.html  só com --embutir: imagens em base64

Os dois relatórios saem dos mesmos dados. Mesma entrada, mesmos arquivos.

Códigos de saída: 0 gerado; 1 resultados.json com problemas (todos listados);
2 erro de uso (pasta, arquivo ou JSON ilegível).

Ao terminar, imprime uma linha JSON com total_evidencias, maior_print_kb e
maior_gif_kb, para o registro do Pacote de evidências.

Só biblioteca padrão do Python 3.
"""

import base64
import html
import json
import math
import os
import re
import sys
from urllib.parse import quote

VERSAO = "1.2.0"
FORMATO = "resultados-verificacao@1"

TETO_PRINT = 300 * 1024  # 307.200 bytes
TETO_GIF = 3 * 1024 * 1024  # 3.145.728 bytes
MIN_QUADROS_GIF = 3
MIN_MS_QUADRO_GIF = 1000  # cada quadro fica ao menos 1 segundo na tela
LIMITE_TEXTO = 4000  # caracteres de evidência em texto mostrados no relatório

EXT_PRINT = (".png", ".jpg", ".jpeg")
EXT_GIF = (".gif",)
EXT_TEXTO = (".txt", ".log", ".json", ".md", ".csv")

TIPOS_CASO = ("aceite", "nao_funcional", "regressao")
RESULTADOS = ("aprovado", "reprovado", "bloqueado")
TIPOS_RODADA = ("primeira", "reteste")
TIPOS_EVIDENCIA = ("print", "gif", "texto")
SEVERIDADES = ("baixa", "media", "alta", "critica")
STATUS_DEFEITO = ("aberto", "em_correcao", "corrigido", "verificado", "encerrado")
RESULTADOS_ACEITE = ("aceito", "aceito_com_ressalvas", "rejeitado")

ROTULO = {
    "aprovado": "Aprovado",
    "reprovado": "Reprovado",
    "bloqueado": "Bloqueado",
    "aceite": "Critérios de aceite",
    "nao_funcional": "Requisitos não funcionais",
    "regressao": "Regressão",
    "primeira": "primeira rodada",
    "reteste": "reteste",
    "baixa": "Baixa",
    "media": "Média",
    "alta": "Alta",
    "critica": "Crítica",
    "aberto": "Aberto",
    "em_correcao": "Em correção",
    "corrigido": "Corrigido",
    "verificado": "Verificado",
    "encerrado": "Encerrado",
    "aceito": "Aceito",
    "aceito_com_ressalvas": "Aceito com ressalvas",
    "rejeitado": "Rejeitado",
}

RE_CT = re.compile(r"^CT[0-9]+$")
RE_DF = re.compile(r"^DF[0-9]+$")
RE_RS = re.compile(r"^RS[0-9]+$")
RE_REQ = re.compile(r"^(CA|RNF|CP)[0-9]+$")
RE_RODADA = re.compile(r"^(rodada-1|reteste-[0-9]+)$")
RE_COMMIT = re.compile(r"^[0-9a-f]{7,40}$")
RE_DATA = re.compile(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}([T ][0-9]{2}:[0-9]{2}(:[0-9]{2})?(\.[0-9]+)?(Z|[+-][0-9]{2}:?[0-9]{2})?)?$")
PREFIXO_REQ = {"aceite": "CA", "nao_funcional": "RNF", "regressao": "CP"}


class ErroDeUso(Exception):
    pass


# ---------------------------------------------------------------- leitura


def carregar(pasta):
    if not os.path.isdir(pasta):
        raise ErroDeUso(f"A pasta da rodada não existe: {pasta}")
    arq = os.path.join(pasta, "resultados.json")
    if not os.path.isfile(arq):
        raise ErroDeUso(f"Não há resultados.json na pasta da rodada: {arq}")
    try:
        with open(arq, encoding="utf-8") as f:
            return json.load(f)
    except UnicodeDecodeError:
        raise ErroDeUso("resultados.json não está em UTF-8.")
    except json.JSONDecodeError as e:
        raise ErroDeUso(f"resultados.json não é um JSON válido: linha {e.lineno}, coluna {e.colno}: {e.msg}.")


# ---------------------------------------------------------------- validação


class Validador:
    def __init__(self, pasta):
        self.pasta = os.path.realpath(pasta)
        self.erros = []
        self.gifs_vistos = set()

    def erro(self, onde, msg):
        self.erros.append(f"{onde}: {msg}")

    def texto(self, obj, campo, onde, obrigatorio=True, padrao=None, valores=None):
        v = obj.get(campo) if isinstance(obj, dict) else None
        if v is None or (isinstance(v, str) and not v.strip()):
            if obrigatorio:
                self.erro(onde, f"falta o campo '{campo}'.")
            return None
        if not isinstance(v, str):
            self.erro(onde, f"'{campo}' deve ser texto.")
            return None
        if valores and v not in valores:
            self.erro(onde, f"'{campo}' = '{v}' não é permitido; use um de: {', '.join(valores)}.")
            return None
        if padrao and not padrao.match(v):
            self.erro(onde, f"'{campo}' = '{v}' está fora do formato esperado.")
            return None
        return v

    def inteiro(self, obj, campo, onde, obrigatorio=True, minimo=None):
        v = obj.get(campo) if isinstance(obj, dict) else None
        if v is None:
            if obrigatorio:
                self.erro(onde, f"falta o campo '{campo}'.")
            return None
        if isinstance(v, bool) or not isinstance(v, int):
            self.erro(onde, f"'{campo}' deve ser número inteiro.")
            return None
        if minimo is not None and v < minimo:
            self.erro(onde, f"'{campo}' deve ser {minimo} ou mais.")
            return None
        return v

    def lista(self, obj, campo, onde, obrigatorio=True, minimo=0):
        v = obj.get(campo) if isinstance(obj, dict) else None
        if v is None:
            if obrigatorio:
                self.erro(onde, f"falta o campo '{campo}'.")
            return []
        if not isinstance(v, list):
            self.erro(onde, f"'{campo}' deve ser uma lista.")
            return []
        if len(v) < minimo:
            self.erro(onde, f"'{campo}' precisa de ao menos {minimo} item(ns).")
        return v

    def objeto(self, obj, campo, onde, obrigatorio=True):
        v = obj.get(campo) if isinstance(obj, dict) else None
        if v is None:
            if obrigatorio:
                self.erro(onde, f"falta o campo '{campo}'.")
            return None
        if not isinstance(v, dict):
            self.erro(onde, f"'{campo}' deve ser um objeto.")
            return None
        return v

    def arquivo(self, caminho, tipo, onde):
        """Confere caminho, existência, extensão e peso. Devolve o tamanho em bytes ou None."""
        if os.path.isabs(caminho) or caminho.startswith("/") or "\\" in caminho:
            self.erro(onde, f"o caminho '{caminho}' deve ser relativo à pasta da rodada, com '/'.")
            return None
        partes = caminho.split("/")
        if ".." in partes or "" in partes or "." in partes:
            self.erro(onde, f"o caminho '{caminho}' não pode ter '..', '.' nem barras repetidas.")
            return None
        real = os.path.realpath(os.path.join(self.pasta, caminho))
        if not real.startswith(self.pasta + os.sep):
            self.erro(onde, f"o caminho '{caminho}' sai da pasta da rodada.")
            return None
        if not os.path.isfile(real):
            self.erro(onde, f"o arquivo citado não existe: {caminho}")
            return None
        ext = os.path.splitext(caminho)[1].lower()
        esperado = {"print": EXT_PRINT, "gif": EXT_GIF, "texto": EXT_TEXTO}[tipo]
        if ext not in esperado:
            self.erro(onde, f"'{caminho}' é do tipo {tipo} e deve terminar em {', '.join(esperado)}.")
        tam = os.path.getsize(real)
        if tipo == "print" and tam > TETO_PRINT:
            self.erro(onde, f"o print '{caminho}' tem {kb(tam)} KB; o teto é 300 KB. Refaça a evidência.")
        if tipo == "gif" and tam > TETO_GIF:
            self.erro(onde, f"o GIF '{caminho}' tem {kb(tam)} KB; o teto é 3 MB (3072 KB). Refaça a evidência.")
        if tipo == "gif" and ext in EXT_GIF and real not in self.gifs_vistos:
            self.gifs_vistos.add(real)
            q = quadros_gif(real)
            if len(q) < MIN_QUADROS_GIF:
                self.erro(onde, f"o GIF '{caminho}' tem {len(q)} quadro(s); o mínimo é {MIN_QUADROS_GIF}, para mostrar a jornada. Refaça a evidência.")
            elif min(q) < MIN_MS_QUADRO_GIF:
                self.erro(onde, f"o GIF '{caminho}' tem quadro de {min(q)} ms; cada quadro fica ao menos {MIN_MS_QUADRO_GIF} ms na tela. Refaça a evidência.")
        return tam


def quadros_gif(caminho):
    """Devolve a duração, em milissegundos, de cada quadro de um GIF."""
    import struct
    b = open(caminho, "rb").read()
    d, i = [], 0
    while True:
        i = b.find(b"\x21\xf9\x04", i)
        if i < 0:
            return d
        d.append(struct.unpack("<H", b[i + 4:i + 6])[0] * 10)
        i += 3


def validar(d, pasta):
    v = Validador(pasta)
    if not isinstance(d, dict):
        v.erro("resultados.json", "o conteúdo deve ser um objeto JSON.")
        return v.erros, {}

    arquivos = {}  # caminho -> (tipo, bytes)

    def anota(caminho, tipo, onde):
        tam = v.arquivo(caminho, tipo, onde)
        if tam is not None:
            arquivos[caminho] = (tipo, tam)

    fmt = d.get("formato")
    if fmt != FORMATO:
        v.erro("formato", f"deve ser '{FORMATO}' (veio '{fmt}').")

    ini = v.objeto(d, "iniciativa", "iniciativa")
    if ini is not None:
        v.texto(ini, "id", "iniciativa")
        v.texto(ini, "nome", "iniciativa")

    rod = v.objeto(d, "rodada", "rodada")
    if rod is not None:
        codigo = v.texto(rod, "codigo", "rodada", padrao=RE_RODADA)
        numero = v.inteiro(rod, "numero", "rodada", minimo=1)
        tipo = v.texto(rod, "tipo", "rodada", valores=TIPOS_RODADA)
        v.texto(rod, "rodada_verificacao_id", "rodada", obrigatorio=False)
        if tipo == "primeira" and (numero not in (None, 1) or codigo not in (None, "rodada-1")):
            v.erro("rodada", "a primeira rodada tem numero 1 e codigo 'rodada-1'.")
        if tipo == "reteste" and codigo == "rodada-1":
            v.erro("rodada", "reteste usa codigo 'reteste-<n>'.")
        nome_pasta = os.path.basename(os.path.realpath(pasta))
        if codigo and nome_pasta != codigo:
            v.erro("rodada", f"o codigo '{codigo}' deve ser o nome da pasta da rodada ('{nome_pasta}').")

    for i, r in enumerate(v.lista(d, "versao_testada", "versao_testada", minimo=1)):
        onde = f"versao_testada[{i + 1}]"
        if not isinstance(r, dict):
            v.erro(onde, "deve ser um objeto.")
            continue
        if "nome" in r and "repositorio" not in r:
            v.erro(onde, "o nome do Repositório vai em 'repositorio', não em 'nome'.")
        else:
            v.texto(r, "repositorio", onde)
        v.texto(r, "branch", onde)
        v.texto(r, "commit", onde, padrao=RE_COMMIT)
        v.inteiro(r, "pr", onde, obrigatorio=False, minimo=1)
        v.texto(r, "build_pacote_id", onde, obrigatorio=False)

    v.texto(d, "data", "data", padrao=RE_DATA)
    v.texto(d, "criterio_aprovacao", "criterio_aprovacao")

    historias = set()
    for i, h in enumerate(v.lista(d, "historias", "historias")):
        onde = f"historias[{i + 1}]"
        if not isinstance(h, dict):
            v.erro(onde, "deve ser um objeto.")
            continue
        cod = v.texto(h, "codigo", onde)
        v.texto(h, "titulo", onde)
        if cod:
            if cod in historias:
                v.erro(onde, f"história '{cod}' repetida.")
            historias.add(cod)
        gif = v.texto(h, "gif", onde, obrigatorio=False)
        if gif:
            anota(gif, "gif", f"{onde} ({cod or '?'})")

    casos = {}
    for i, c in enumerate(v.lista(d, "casos", "casos", minimo=1)):
        if not isinstance(c, dict):
            v.erro(f"casos[{i + 1}]", "deve ser um objeto.")
            continue
        cod = v.texto(c, "codigo", f"casos[{i + 1}]", padrao=RE_CT)
        onde = f"caso {cod}" if cod else f"casos[{i + 1}]"
        if cod:
            if cod in casos:
                v.erro(onde, "código de caso repetido.")
            casos[cod] = c
        tipo = v.texto(c, "tipo", onde, valores=TIPOS_CASO)
        req = v.objeto(c, "requisito", onde)
        if req is not None:
            rc = v.texto(req, "codigo", onde + " · requisito", padrao=RE_REQ)
            v.texto(req, "texto", onde + " · requisito")
            if rc and tipo and not re.match(rf"^{PREFIXO_REQ[tipo]}[0-9]+$", rc):
                v.erro(onde, f"caso do tipo {tipo} prova um requisito {PREFIXO_REQ[tipo]}<n> (veio '{rc}').")
        hist = v.texto(c, "historia", onde, obrigatorio=False)
        if hist and hist not in historias:
            v.erro(onde, f"a história '{hist}' não está em 'historias'.")
        passos = v.lista(c, "passos", onde, minimo=1)
        for p in passos:
            if not isinstance(p, str) or not p.strip():
                v.erro(onde, "cada passo deve ser um texto não vazio.")
                break
        v.texto(c, "resultado_esperado", onde)
        v.texto(c, "observado", onde)
        res = v.texto(c, "resultado", onde, valores=RESULTADOS)
        mot = v.texto(c, "motivo_bloqueio", onde, obrigatorio=(res == "bloqueado"))
        if mot and res != "bloqueado":
            v.erro(onde, "'motivo_bloqueio' só vale para caso bloqueado.")
        evs = v.lista(c, "evidencias", onde, minimo=0)
        if res in ("aprovado", "reprovado") and not evs:
            v.erro(onde, f"caso {res} precisa de ao menos uma evidência.")
        for j, e in enumerate(evs):
            oe = f"{onde} · evidencias[{j + 1}]"
            if not isinstance(e, dict):
                v.erro(oe, "deve ser um objeto.")
                continue
            te = v.texto(e, "tipo", oe, valores=TIPOS_EVIDENCIA)
            ca = v.texto(e, "caminho", oe)
            v.texto(e, "descricao", oe)
            if te and ca:
                anota(ca, te, oe)
        v.texto(c, "execucao_verificacao_id", onde, obrigatorio=False)

    defeitos = {}
    casos_com_defeito = set()
    for i, df in enumerate(v.lista(d, "defeitos", "defeitos")):
        if not isinstance(df, dict):
            v.erro(f"defeitos[{i + 1}]", "deve ser um objeto.")
            continue
        cod = v.texto(df, "codigo", f"defeitos[{i + 1}]", padrao=RE_DF)
        onde = f"defeito {cod}" if cod else f"defeitos[{i + 1}]"
        if cod:
            if cod in defeitos:
                v.erro(onde, "código de defeito repetido.")
            defeitos[cod] = df
        v.texto(df, "severidade", onde, valores=SEVERIDADES)
        v.texto(df, "status", onde, valores=STATUS_DEFEITO)
        v.texto(df, "resumo", onde)
        ct = v.texto(df, "caso_teste_codigo", onde, padrao=RE_CT)
        if ct:
            if ct not in casos:
                v.erro(onde, f"o caso de origem '{ct}' não está em 'casos'.")
            casos_com_defeito.add(ct)
        # 1.2.0: o mesmo problema visto em mais de um caso é um Defeito só; os outros casos reprovados entram aqui
        for lg in (v.lista(df, "casos_ligados", onde, obrigatorio=False) or []):
            if not isinstance(lg, str) or not RE_CT.match(lg):
                v.erro(onde, f"'casos_ligados' só aceita códigos de caso (recebido: {lg!r}).")
            elif lg not in casos:
                v.erro(onde, f"o caso ligado '{lg}' não está em 'casos'.")
            elif lg == ct:
                v.erro(onde, f"o caso de origem '{lg}' não se repete em 'casos_ligados'.")
            else:
                casos_com_defeito.add(lg)

    for cod, c in casos.items():
        if c.get("resultado") == "reprovado" and cod not in casos_com_defeito:
            v.erro(f"caso {cod}", "caso reprovado sem Defeito em 'defeitos'.")

    ac = v.objeto(d, "aceite_pm", "aceite_pm", obrigatorio=False)
    if ac is not None:
        res = v.texto(ac, "resultado", "aceite_pm", valores=RESULTADOS_ACEITE)
        v.texto(ac, "avaliador", "aceite_pm")
        v.texto(ac, "data", "aceite_pm", padrao=RE_DATA)
        v.texto(ac, "observacoes", "aceite_pm", obrigatorio=False)
        ress = v.lista(ac, "ressalvas", "aceite_pm", obrigatorio=False)
        if res == "aceito_com_ressalvas" and not ress:
            v.erro("aceite_pm", "aceito com ressalvas precisa de ao menos uma ressalva.")
        if ress and res != "aceito_com_ressalvas":
            v.erro("aceite_pm", "ressalva só existe em 'aceito_com_ressalvas'.")
        vistos = set()
        for j, r in enumerate(ress):
            onde = f"aceite_pm · ressalvas[{j + 1}]"
            if not isinstance(r, dict):
                v.erro(onde, "deve ser um objeto.")
                continue
            rc = v.texto(r, "codigo", onde, padrao=RE_RS)
            if rc:
                if rc in vistos:
                    v.erro(onde, f"ressalva '{rc}' repetida.")
                vistos.add(rc)
            v.texto(r, "descricao", onde)
            dc = v.texto(r, "defeito_codigo", onde, obrigatorio=False, padrao=RE_DF)
            if dc and dc not in defeitos:
                v.erro(onde, f"o defeito '{dc}' não está em 'defeitos'.")

    return v.erros, arquivos


# ---------------------------------------------------------------- contagens (fonte única dos números)


def kb(n):
    return int(math.ceil(n / 1024.0))


def totais(d):
    casos = d["casos"]
    por_resultado = {r: sum(1 for c in casos if c["resultado"] == r) for r in RESULTADOS}
    por_tipo = {}
    for t in TIPOS_CASO:
        sub = [c for c in casos if c["tipo"] == t]
        if sub:
            por_tipo[t] = {r: sum(1 for c in sub if c["resultado"] == r) for r in RESULTADOS}
            por_tipo[t]["total"] = len(sub)
    defeitos = d.get("defeitos") or []
    return {
        "total": len(casos),
        "por_resultado": por_resultado,
        "por_tipo": por_tipo,
        "defeitos": len(defeitos),
        "defeitos_abertos": sum(1 for x in defeitos if x["status"] not in ("verificado", "encerrado")),
    }


def resumo_arquivos(arquivos):
    prints = [b for t, b in arquivos.values() if t == "print"]
    gifs = [b for t, b in arquivos.values() if t == "gif"]
    return {
        "total_evidencias": len(arquivos),
        "maior_print_kb": kb(max(prints)) if prints else 0,
        "maior_gif_kb": kb(max(gifs)) if gifs else 0,
    }


def defeitos_por_caso(d):
    m = {}
    for df in d.get("defeitos") or []:
        m.setdefault(df["caso_teste_codigo"], []).append(df["codigo"])
        for lg in df.get("casos_ligados") or []:
            m.setdefault(lg, []).append(df["codigo"])
    return m


def ler_texto(pasta, caminho):
    with open(os.path.join(pasta, caminho), encoding="utf-8", errors="replace") as f:
        t = f.read()
    t = t.replace("\r\n", "\n")
    cortado = len(t) > LIMITE_TEXTO
    return (t[:LIMITE_TEXTO] if cortado else t).rstrip("\n"), cortado


def secoes(d):
    """A ordem do relatório, igual no README e no HTML."""
    s = [("resumo", "Resumo")]
    s.append(("aceite", ROTULO["aceite"]))
    if any(h.get("gif") for h in d["historias"]):
        s.append(("jornadas", "Jornadas por história"))
    if any(c["tipo"] == "nao_funcional" for c in d["casos"]):
        s.append(("nao_funcional", ROTULO["nao_funcional"]))
    if any(c["tipo"] == "regressao" for c in d["casos"]):
        s.append(("regressao", ROTULO["regressao"]))
    s.append(("defeitos", "Defeitos"))
    s.append(("aceite_pm", "Aceite do PM"))
    return s


def titulo_rodada(d):
    r = d["rodada"]
    return f"Rodada {r['numero']} ({ROTULO[r['tipo']]}) · pasta {r['codigo']}"


def historia_titulo(d, cod):
    for h in d["historias"]:
        if h["codigo"] == cod:
            return h["titulo"]
    return ""


# ---------------------------------------------------------------- Markdown


def md(s):
    s = " ".join(str(s).split())
    s = s.replace("&", "&amp;")
    out = []
    for ch in s:
        if ch in "\\`*_[]<>|~":
            out.append("\\" + ch)
        else:
            out.append(ch)
    return "".join(out)


def cerca(t):
    maior = max((len(m) for m in re.findall(r"`+", t)), default=0)
    return "`" * max(3, maior + 1)


def url(caminho):
    return quote(caminho, safe="/")


def render_md(d, pasta, t, rodape):
    L = []
    a = L.append
    nome = d["iniciativa"]["nome"]
    a(f"# Evidências da verificação · {md(nome)}")
    a("")
    a(f"{md(titulo_rodada(d))}")
    a("")
    dpc = defeitos_por_caso(d)
    gifs_hist = {x["gif"] for x in d["historias"] if x.get("gif")}

    for sid, stitulo in secoes(d):
        a(f"## {stitulo}")
        a("")
        if sid == "resumo":
            pr = t["por_resultado"]
            a(f"- **Data:** {md(d['data'])}")
            a(f"- **Iniciativa:** {md(nome)} ({md(d['iniciativa']['id'])})")
            a(f"- **Casos executados:** {t['total']}")
            a(f"- **Aprovados:** {pr['aprovado']}")
            a(f"- **Reprovados:** {pr['reprovado']}")
            a(f"- **Bloqueados:** {pr['bloqueado']}")
            a(f"- **Defeitos:** {t['defeitos']} ({t['defeitos_abertos']} em aberto)")
            ac = d.get("aceite_pm")
            a(f"- **Aceite do PM:** {md(ROTULO[ac['resultado']]) if ac else 'aguardando a decisão do PM'}")
            a("")
            a(f"**Critério de aprovação:** {md(d['criterio_aprovacao'])}")
            a("")
            a("| Tipo | Total | Aprovados | Reprovados | Bloqueados |")
            a("|---|---:|---:|---:|---:|")
            for tp, n in t["por_tipo"].items():
                a(f"| {ROTULO[tp]} | {n['total']} | {n['aprovado']} | {n['reprovado']} | {n['bloqueado']} |")
            a("")
            a("**Versão testada**")
            a("")
            a("| Repositório | Branch | Commit | PR |")
            a("|---|---|---|---|")
            for r in d["versao_testada"]:
                pr_ = f"#{r['pr']}" if r.get("pr") else "não informado"
                a(f"| {md(r['repositorio'])} | {md(r['branch'])} | `{r['commit']}` | {pr_} |")
            a("")
        elif sid in TIPOS_CASO:
            sub = [c for c in d["casos"] if c["tipo"] == sid]
            if not sub:
                a("Nenhum caso deste tipo nesta rodada.")
                a("")
            for c in sub:
                rq = c["requisito"]
                a(f"### {c['codigo']} · {rq['codigo']} · {ROTULO[c['resultado']]}")
                a("")
                a(f"**Requisito:** {md(rq['texto'])}")
                a("")
                a(f"- **Resultado:** {ROTULO[c['resultado']]}")
                if c.get("historia"):
                    a(f"- **História:** {md(c['historia'])} · {md(historia_titulo(d, c['historia']))}")
                a(f"- **Resultado esperado:** {md(c['resultado_esperado'])}")
                a(f"- **Observado:** {md(c['observado'])}")
                if c.get("motivo_bloqueio"):
                    a(f"- **Motivo do bloqueio:** {md(c['motivo_bloqueio'])}")
                if dpc.get(c["codigo"]):
                    a(f"- **Defeitos:** {', '.join(dpc[c['codigo']])}")
                a("")
                a("**O que foi feito**")
                a("")
                for k, p in enumerate(c["passos"], 1):
                    a(f"{k}. {md(p)}")
                a("")
                evs = c.get("evidencias") or []
                if not evs:
                    a("_Sem evidência: o caso não chegou a ser observado._")
                    a("")
                for e in evs:
                    a(f"**Evidência ({e['tipo']}):** {md(e['descricao'])} · [{md(e['caminho'])}]({url(e['caminho'])})")
                    a("")
                    if e["tipo"] == "gif" and e["caminho"] in gifs_hist:
                        a("_O GIF da jornada aparece uma vez, em Jornadas por história._")
                        a("")
                    elif e["tipo"] in ("print", "gif"):
                        a(f"![{md(e['descricao'])}]({url(e['caminho'])})")
                        a("")
                    else:
                        txt, cortado = ler_texto(pasta, e["caminho"])
                        f = cerca(txt)
                        a(f)
                        a(txt)
                        a(f)
                        a("")
                        if cortado:
                            a(f"_Mostrados os primeiros {LIMITE_TEXTO} caracteres; o conteúdo completo está no arquivo._")
                            a("")
        elif sid == "jornadas":
            for h in d["historias"]:
                if not h.get("gif"):
                    continue
                casos_h = [c["codigo"] for c in d["casos"] if c.get("historia") == h["codigo"]]
                a(f"### {md(h['codigo'])} · {md(h['titulo'])}")
                a("")
                a(f"Casos da jornada: {', '.join(casos_h) if casos_h else 'nenhum'}")
                a("")
                a(f"![Jornada {md(h['codigo'])}]({url(h['gif'])})")
                a("")
        elif sid == "defeitos":
            dfs = d.get("defeitos") or []
            if not dfs:
                a("Nenhum defeito registrado nesta rodada.")
                a("")
            for df in dfs:
                a(f"- **{df['codigo']}** · severidade {ROTULO[df['severidade']]} · {ROTULO[df['status']]} · caso {df['caso_teste_codigo']}: {md(df['resumo'])}")
            if dfs:
                a("")
        elif sid == "aceite_pm":
            ac = d.get("aceite_pm")
            if not ac:
                a("Aguardando a decisão do PM.")
                a("")
            else:
                a(f"- **Resultado:** {ROTULO[ac['resultado']]}")
                a(f"- **Avaliador:** {md(ac['avaliador'])}")
                a(f"- **Data:** {md(ac['data'])}")
                if ac.get("observacoes"):
                    a(f"- **Observações:** {md(ac['observacoes'])}")
                a("")
                for r in ac.get("ressalvas") or []:
                    extra = f" (defeito {r['defeito_codigo']})" if r.get("defeito_codigo") else ""
                    a(f"- **{r['codigo']}**{extra}: {md(r['descricao'])}")
                if ac.get("ressalvas"):
                    a("")
    a("---")
    a("")
    a(f"_{md(rodape)}_")
    a("")
    return "\n".join(L)


# ---------------------------------------------------------------- HTML

CSS = """
*{box-sizing:border-box}
body{margin:0;background:#f5f5f4;color:#1c1c1c;font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
main{max-width:940px;margin:0 auto;padding:40px 32px 64px;background:#fff}
h1{font-size:26px;margin:0 0 4px;line-height:1.25}
h2{font-size:19px;margin:40px 0 14px;padding-bottom:6px;border-bottom:2px solid #1c1c1c}
h3{font-size:16px;margin:0 0 8px}
.sub{color:#555;margin:0 0 24px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}
.kpi{border:1px solid #ddd;border-radius:6px;padding:10px 12px}
.kpi b{display:block;font-size:24px;line-height:1.1}
.kpi span{color:#555;font-size:13px}
.kpi.ok b{color:#1f7a3a}.kpi.falha b{color:#b42318}.kpi.bloq b{color:#9a6700}
table{border-collapse:collapse;width:100%;margin:10px 0 18px;font-size:14px}
th,td{border:1px solid #ddd;padding:6px 8px;text-align:left;vertical-align:top}
th{background:#f0f0ef}
td.n{text-align:right}
code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;background:#f0f0ef;padding:1px 4px;border-radius:3px;word-break:break-all}
pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;background:#f7f7f6;border:1px solid #e2e2e0;border-radius:4px;padding:10px;white-space:pre-wrap;word-break:break-word;margin:6px 0 12px}
.caso{border:1px solid #ddd;border-radius:6px;padding:14px 16px;margin:0 0 16px;break-inside:avoid;page-break-inside:avoid}
.chip{display:inline-block;font-size:12px;font-weight:600;padding:1px 8px;border-radius:10px;border:1px solid;vertical-align:2px;margin-left:6px}
.chip.aprovado,.chip.aceito{color:#1f7a3a;border-color:#1f7a3a;background:#eef7f0}
.chip.reprovado,.chip.rejeitado{color:#b42318;border-color:#b42318;background:#fdf0ef}
.chip.bloqueado,.chip.aceito_com_ressalvas{color:#9a6700;border-color:#9a6700;background:#fdf6e3}
dl{display:grid;grid-template-columns:170px 1fr;gap:4px 12px;margin:8px 0 10px}
dt{color:#555}dd{margin:0}
ol{margin:4px 0 10px;padding-left:22px}
figure{margin:8px 0 14px}
figure img{max-width:100%;height:auto;border:1px solid #ddd;border-radius:4px;display:block}
figcaption{color:#555;font-size:13px;margin-top:4px}
.vazio{color:#555;font-style:italic}
footer{margin-top:40px;color:#777;font-size:12px;border-top:1px solid #ddd;padding-top:10px}
@page{size:A4;margin:14mm 12mm}
@media print{
 body{background:#fff;font-size:11pt}
 main{max-width:none;padding:0}
 h2{break-after:avoid;page-break-after:avoid}
 figure{break-inside:avoid;page-break-inside:avoid}
 figure img{max-height:120mm;width:auto}
 a{color:inherit;text-decoration:none}
}
"""


def h(s):
    return html.escape(str(s), quote=True)


MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif"}


def src_imagem(pasta, caminho, embutir):
    if not embutir:
        return h(url(caminho))
    with open(os.path.join(pasta, caminho), "rb") as f:
        dados = base64.b64encode(f.read()).decode("ascii")
    return f"data:{MIME[os.path.splitext(caminho)[1].lower()]};base64,{dados}"


def render_html(d, pasta, t, rodape, embutir=False):
    L = []
    a = L.append
    nome = d["iniciativa"]["nome"]
    dpc = defeitos_por_caso(d)
    gifs_hist = {x["gif"] for x in d["historias"] if x.get("gif")}
    a("<!DOCTYPE html>")
    a('<html lang="pt-BR">')
    a("<head>")
    a('<meta charset="utf-8">')
    a('<meta name="viewport" content="width=device-width, initial-scale=1">')
    a(f"<title>Evidências da verificação · {h(nome)} · {h(d['rodada']['codigo'])}</title>")
    a(f"<style>{CSS}</style>")
    a("</head>")
    a("<body>")
    a("<main>")
    a(f"<h1>Evidências da verificação · {h(nome)}</h1>")
    a(f'<p class="sub">{h(titulo_rodada(d))}</p>')

    for sid, stitulo in secoes(d):
        a(f'<section id="{sid}">')
        a(f"<h2>{h(stitulo)}</h2>")
        if sid == "resumo":
            pr = t["por_resultado"]
            a('<div class="kpis">')
            a(f'<div class="kpi"><b>{t["total"]}</b><span>Casos executados</span></div>')
            a(f'<div class="kpi ok"><b>{pr["aprovado"]}</b><span>Aprovados</span></div>')
            a(f'<div class="kpi falha"><b>{pr["reprovado"]}</b><span>Reprovados</span></div>')
            a(f'<div class="kpi bloq"><b>{pr["bloqueado"]}</b><span>Bloqueados</span></div>')
            a("</div>")
            ac = d.get("aceite_pm")
            a("<dl>")
            a(f"<dt>Data</dt><dd>{h(d['data'])}</dd>")
            a(f"<dt>Iniciativa</dt><dd>{h(nome)} ({h(d['iniciativa']['id'])})</dd>")
            a(f"<dt>Defeitos</dt><dd>{t['defeitos']} ({t['defeitos_abertos']} em aberto)</dd>")
            if ac:
                a(f'<dt>Aceite do PM</dt><dd>{h(ROTULO[ac["resultado"]])}<span class="chip {h(ac["resultado"])}">{h(ROTULO[ac["resultado"]])}</span></dd>')
            else:
                a("<dt>Aceite do PM</dt><dd>aguardando a decisão do PM</dd>")
            a(f"<dt>Critério de aprovação</dt><dd>{h(d['criterio_aprovacao'])}</dd>")
            a("</dl>")
            a("<table><thead><tr><th>Tipo</th><th>Total</th><th>Aprovados</th><th>Reprovados</th><th>Bloqueados</th></tr></thead><tbody>")
            for tp, n in t["por_tipo"].items():
                a(f'<tr><td>{h(ROTULO[tp])}</td><td class="n">{n["total"]}</td><td class="n">{n["aprovado"]}</td><td class="n">{n["reprovado"]}</td><td class="n">{n["bloqueado"]}</td></tr>')
            a("</tbody></table>")
            a("<h3>Versão testada</h3>")
            a("<table><thead><tr><th>Repositório</th><th>Branch</th><th>Commit</th><th>PR</th></tr></thead><tbody>")
            for r in d["versao_testada"]:
                pr_ = f"#{r['pr']}" if r.get("pr") else "não informado"
                a(f"<tr><td>{h(r['repositorio'])}</td><td>{h(r['branch'])}</td><td><code>{h(r['commit'])}</code></td><td>{h(pr_)}</td></tr>")
            a("</tbody></table>")
        elif sid in TIPOS_CASO:
            sub = [c for c in d["casos"] if c["tipo"] == sid]
            if not sub:
                a('<p class="vazio">Nenhum caso deste tipo nesta rodada.</p>')
            for c in sub:
                rq = c["requisito"]
                a(f'<article class="caso" id="{h(c["codigo"])}">')
                a(f'<h3>{h(c["codigo"])} · {h(rq["codigo"])}<span class="chip {h(c["resultado"])}">{h(ROTULO[c["resultado"]])}</span></h3>')
                a(f"<p><b>Requisito:</b> {h(rq['texto'])}</p>")
                a("<dl>")
                a(f"<dt>Resultado</dt><dd>{h(ROTULO[c['resultado']])}</dd>")
                if c.get("historia"):
                    a(f"<dt>História</dt><dd>{h(c['historia'])} · {h(historia_titulo(d, c['historia']))}</dd>")
                a(f"<dt>Resultado esperado</dt><dd>{h(c['resultado_esperado'])}</dd>")
                a(f"<dt>Observado</dt><dd>{h(c['observado'])}</dd>")
                if c.get("motivo_bloqueio"):
                    a(f"<dt>Motivo do bloqueio</dt><dd>{h(c['motivo_bloqueio'])}</dd>")
                if dpc.get(c["codigo"]):
                    a(f"<dt>Defeitos</dt><dd>{h(', '.join(dpc[c['codigo']]))}</dd>")
                a("</dl>")
                a("<p><b>O que foi feito</b></p>")
                a("<ol>")
                for p in c["passos"]:
                    a(f"<li>{h(p)}</li>")
                a("</ol>")
                evs = c.get("evidencias") or []
                if not evs:
                    a('<p class="vazio">Sem evidência: o caso não chegou a ser observado.</p>')
                for e in evs:
                    leg = f"Evidência ({h(e['tipo'])}): {h(e['descricao'])} · <a href=\"{h(url(e['caminho']))}\">{h(e['caminho'])}</a>"
                    if e["tipo"] == "gif" and e["caminho"] in gifs_hist:
                        a(f'<p>{leg}</p>')
                        a('<p class="vazio">O GIF da jornada aparece uma vez, em Jornadas por história.</p>')
                    elif e["tipo"] in ("print", "gif"):
                        a(f'<figure><img src="{src_imagem(pasta, e["caminho"], embutir)}" alt="{h(e["descricao"])}" loading="lazy"><figcaption>{leg}</figcaption></figure>')
                    else:
                        txt, cortado = ler_texto(pasta, e["caminho"])
                        a(f"<p>{leg}</p>")
                        a(f"<pre>{h(txt)}</pre>")
                        if cortado:
                            a(f'<p class="vazio">Mostrados os primeiros {LIMITE_TEXTO} caracteres; o conteúdo completo está no arquivo.</p>')
                a("</article>")
        elif sid == "jornadas":
            for hi in d["historias"]:
                if not hi.get("gif"):
                    continue
                casos_h = [c["codigo"] for c in d["casos"] if c.get("historia") == hi["codigo"]]
                a('<article class="caso">')
                a(f"<h3>{h(hi['codigo'])} · {h(hi['titulo'])}</h3>")
                a(f"<p>Casos da jornada: {h(', '.join(casos_h) if casos_h else 'nenhum')}</p>")
                a(f'<figure><img src="{src_imagem(pasta, hi["gif"], embutir)}" alt="Jornada {h(hi["codigo"])}" loading="lazy"><figcaption><a href="{h(url(hi["gif"]))}">{h(hi["gif"])}</a></figcaption></figure>')
                a("</article>")
        elif sid == "defeitos":
            dfs = d.get("defeitos") or []
            if not dfs:
                a('<p class="vazio">Nenhum defeito registrado nesta rodada.</p>')
            else:
                a("<table><thead><tr><th>Código</th><th>Severidade</th><th>Situação</th><th>Caso</th><th>Resumo</th></tr></thead><tbody>")
                for df in dfs:
                    a(f'<tr><td>{h(df["codigo"])}</td><td>{h(ROTULO[df["severidade"]])}</td><td>{h(ROTULO[df["status"]])}</td><td><a href="#{h(df["caso_teste_codigo"])}">{h(df["caso_teste_codigo"])}</a></td><td>{h(df["resumo"])}</td></tr>')
                a("</tbody></table>")
        elif sid == "aceite_pm":
            ac = d.get("aceite_pm")
            if not ac:
                a('<p class="vazio">Aguardando a decisão do PM.</p>')
            else:
                a("<dl>")
                a(f'<dt>Resultado</dt><dd>{h(ROTULO[ac["resultado"]])}<span class="chip {h(ac["resultado"])}">{h(ROTULO[ac["resultado"]])}</span></dd>')
                a(f"<dt>Avaliador</dt><dd>{h(ac['avaliador'])}</dd>")
                a(f"<dt>Data</dt><dd>{h(ac['data'])}</dd>")
                if ac.get("observacoes"):
                    a(f"<dt>Observações</dt><dd>{h(ac['observacoes'])}</dd>")
                a("</dl>")
                if ac.get("ressalvas"):
                    a("<ul>")
                    for r in ac["ressalvas"]:
                        extra = f" (defeito {h(r['defeito_codigo'])})" if r.get("defeito_codigo") else ""
                        a(f"<li><b>{h(r['codigo'])}</b>{extra}: {h(r['descricao'])}</li>")
                    a("</ul>")
        a("</section>")
    a(f"<footer>{h(rodape)}</footer>")
    a("</main>")
    a("</body>")
    a("</html>")
    a("")
    return "\n".join(L)


# ---------------------------------------------------------------- principal


def escrever(caminho, conteudo):
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(conteudo)


def main(argv):
    args = [x for x in argv[1:] if not x.startswith("--")]
    opcoes = [x for x in argv[1:] if x.startswith("--")]
    desconhecidas = [o for o in opcoes if o not in ("--embutir", "--confere", "--help")]
    if "--help" in opcoes:
        print(__doc__)
        return 0
    if len(args) != 1 or desconhecidas:
        sys.stderr.write("Uso: python3 gera_evidencias.py <pasta-da-rodada> [--embutir]\n")
        return 2
    pasta = args[0]
    embutir = "--embutir" in opcoes
    try:
        d = carregar(pasta)
    except ErroDeUso as e:
        sys.stderr.write(f"Erro: {e}\n")
        return 2

    erros, arquivos = validar(d, pasta)
    if "--confere" in opcoes:
        for e in erros:
            sys.stderr.write(f"  - {e}\n")
        print(json.dumps({"confere": not erros, "problemas": len(erros)}))
        return 1 if erros else 0
    if erros:
        # Relatório de uma geração anterior não vale mais: sai da pasta para não ir ao commit.
        apagados = []
        for nome in ("README.md", "evidencias.html", "evidencias-completo.html"):
            p = os.path.join(pasta, nome)
            if os.path.isfile(p):
                os.remove(p)
                apagados.append(nome)
        sys.stderr.write(f"resultados.json tem {len(erros)} problema(s); nada foi gerado:\n")
        for e in erros:
            sys.stderr.write(f"  - {e}\n")
        if apagados:
            sys.stderr.write(f"Removidos os relatórios de uma geração anterior, que não valem mais: {', '.join(apagados)}.\n")
        return 1

    t = totais(d)
    rodape = (
        f"Gerado por gera_evidencias.py {VERSAO} a partir de resultados.json "
        f"({FORMATO}). Não editar à mão: corrija o resultados.json e gere de novo."
    )
    escrever(os.path.join(pasta, "README.md"), render_md(d, pasta, t, rodape))
    escrever(os.path.join(pasta, "evidencias.html"), render_html(d, pasta, t, rodape))
    gerados = ["README.md", "evidencias.html"]
    if embutir:
        escrever(os.path.join(pasta, "evidencias-completo.html"), render_html(d, pasta, t, rodape, embutir=True))
        gerados.append("evidencias-completo.html")

    saida = {"gerados": gerados, "versao_script": VERSAO, "casos": t["total"]}
    saida.update(t["por_resultado"])
    saida.update(resumo_arquivos(arquivos))
    print(json.dumps(saida, ensure_ascii=False, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
