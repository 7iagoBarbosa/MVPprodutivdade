export default {
  key: "splitItens", // appsmith.store.splitItens

  // ========= Helpers =========
  uid() {
    return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
  },

  toNumBR(v) {
    let s = String(v ?? "").trim();
    if (!s) return 0;

    s = s.replace(/\s+/g, "");

    // 1.234,56 -> 1234.56
    if (s.includes(",") && s.includes(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      // 10,5 -> 10.5
      s = s.replace(",", ".");
    }

    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  },

  toBRStr(v) {
    if (v === null || v === undefined || v === "") return "";
    const n = Number(v);
    if (Number.isFinite(n)) {
      return n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    }
    return String(v).replace(".", ",");
  },

  row() {
    return tblProdutividade.selectedRow || {};
  },

  // ========= Store =========
  getItens() {
    return appsmith.store[this.key] || [];
  },

  async reset() {
    await storeValue(this.key, []);
  },

  // ========= Modal =========
  async initModal() {
    // opcional: atualizar listas usadas no modal
    try { await qVariedadesList.run(); } catch (e) {}
    try { await qFilterCulturas.run(); } catch (e) {}

    await this.reset();
    await this.addItem(); // abre com 1 item

    // preencher Bloco A com valores existentes (se os inputs existirem)
    const r = this.row();

    try {
      if (typeof inpAreaAtualEdit !== "undefined") {
        inpAreaAtualEdit.setValue(this.toBRStr(r.area_variedade_ha ?? ""));
      }
    } catch (e) {}

    try {
      if (typeof inpProdAtualEdit !== "undefined") {
        inpProdAtualEdit.setValue(this.toBRStr(r.produtividade ?? ""));
      }
    } catch (e) {}
  },

  async abrirModal() {
    const r = this.row();
    if (!r?.id) {
      showAlert("Selecione uma linha (talhão) na tabela antes.", "warning");
      return;
    }

    await this.initModal();
    showModal("mdlAddVar");
  },

  // ========= Itens dinâmicos (Bloco B) =========
  async addItem() {
    const arr = this.getItens();
    const culturaDefault = (this.row()?.cultura || "").trim();

    const novo = {
      uid: this.uid(),          // <- use isso como Data Identifier do List
      cultura: culturaDefault,
      variedade: "",
      area_ha: "",
      produtividade: ""
    };

    await storeValue(this.key, [...arr, novo]);
  },

  async removeItem(idx) {
    const arr = [...this.getItens()];
    arr.splice(idx, 1);
    await storeValue(this.key, arr);
  },

  async updateItem(idx, patch) {
    const arr = [...this.getItens()];
    arr[idx] = { ...(arr[idx] || {}), ...patch };
    await storeValue(this.key, arr);
  },

  // ========= Salvar (sem validação) =========
  async salvarSplitBatch() {
    const r = this.row();

    // Sempre manda número (nunca undefined), senão vira NULL no SQL
    const areaAtualTxt =
      (typeof inpAreaAtualEdit !== "undefined" ? inpAreaAtualEdit.text : "") ||
      r.area_variedade_ha ||
      r.area_total_ha ||
      0;

    const prodAtualTxt =
      (typeof inpProdAtualEdit !== "undefined" ? inpProdAtualEdit.text : "") ||
      r.produtividade ||
      0;

    const areaAtual = this.toNumBR(areaAtualTxt);
    const prodAtual = this.toNumBR(prodAtualTxt);

    // Sanitiza payload (evita "" virar NULL/erro no cast do Postgres)
    const itensPayload = this.getItens()
      .filter(it => (it.variedade || "").trim() !== "") // mantém só os que têm variedade preenchida
      .map(it => ({
        cultura: (it.cultura || r.cultura || "").trim(),
        variedade: (it.variedade || "").trim(),
        area_ha: this.toNumBR(it.area_ha),
        produtividade: this.toNumBR(it.produtividade)
      }));

    try {
      await qSplitBatch.run({
        tv_id: r.tv_id ?? null,
        talhoes_id: r.id,
        harvest_name: r.harvest_name,
        area_atual: areaAtual,
        prod_atual: prodAtual,
        usuario: "tiago",
        itens_json: JSON.stringify(itensPayload)
      });

      showAlert("Alterações salvas!", "success");
      closeModal("mdlAddVar");
      await this.reset();
      await qListGrid.run();
    } catch (e) {
      showAlert(e?.message || "Erro ao salvar", "error");
    }
  }
};