export default {
  parsePtNumber(raw) {
    if (raw === null || raw === undefined) return null;
    let s = String(raw).trim();
    if (s === "") return null;

    s = s.replace(/\s/g, "");

    if (s.includes(",") && s.includes(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else if (s.includes(",")) {
      s = s.replace(",", ".");
    }

    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  },

  async salvarTudo() {
    const rows = tblProdutividade.updatedRows || [];
    if (!rows.length) {
      showAlert("Nenhuma alteração para salvar.", "info");
      return;
    }

    // tabela completa (linhas carregadas)
    const full = tblProdutividade.tableData || [];

    // tenta preencher id quando vier faltando
    const payload = rows.map(r => {
      // 1) id direto
      let id = r.id;

      // 2) fallback: achar no tableData por farm/plot/harvest/cultura (chave natural)
      if (!id) {
        const match = full.find(x =>
          x.farm_id === r.farm_id &&
          x.plot_id === r.plot_id &&
          x.harvest_name === r.harvest_name &&
          x.cultura === r.cultura
        );
        id = match?.id;
      }

      return {
        id,
        variedade: r.variedade,
        produtividade: this.parsePtNumber(r.produtividade),
        usuario: "tiago",
      };
    });

    // bloqueia se algum id não foi encontrado
    const semId = payload.filter(p => !p.id);
    if (semId.length) {
      showAlert(
        "Erro: há alterações sem ID do talhão. Verifique a coluna 'id' na tabela e defina Primary key column = id.",
        "error"
      );
      console.log("Linhas sem id:", semId);
      return;
    }

    // salva (linha a linha)
    for (const p of payload) {
      await qUpsertManual.run(p);
    }

    showAlert(`Salvo! (${payload.length} linhas)`, "success");
    await qListGrid.run();
  }
}