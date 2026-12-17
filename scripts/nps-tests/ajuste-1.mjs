/**
 * Ajuste 1 da Fase 4 (devolução da Fase 5, rodada 1): um teste por Defeito corrigido, com o código
 * do Defeito no nome. Os testes das partes não mudam o que cobram.
 */
export default async function ({ test, assert, ajuda }) {
  const { criarAppNps } = ajuda;

  await test("DF10 (CT78, API12): Meu perfil com Telefone abc responde 400 INVALID_PHONE e não apaga o telefone salvo", async () => {
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const P = "/api/admin/me/perfil";
      const putP = (b) => ctx.http(P, { method: "PUT", headers: g.H, body: JSON.stringify(b) });
      const ok = await putP({ name: "Dra. Helena Vilar", phone: "(11) 91234-5678" });
      assert.equal(ok.status, 200, ok.text);
      assert.equal(ok.json.user.phone, "11912345678");
      const ruim = await putP({ name: "Dra. Helena Vilar", phone: "abc" });
      assert.equal(ruim.status, 400, ruim.text);
      assert.equal(ruim.json.code, "INVALID_PHONE");
      const depois = await ctx.http(P, { headers: g.H });
      assert.equal(depois.json.user.phone, "11912345678", "o telefone salvo antes continua");
      assert.equal(depois.json.user.name, "Dra. Helena Vilar");
      const letras = await putP({ phone: "11 9abc1234-5678" });
      assert.equal(letras.status, 400, "letras no meio também é inválido");
      assert.equal((await putP({ phone: "" })).json.user.phone, "", "vazio continua apagando");
    } finally {
      await ctx.fechar();
    }
  });
}
