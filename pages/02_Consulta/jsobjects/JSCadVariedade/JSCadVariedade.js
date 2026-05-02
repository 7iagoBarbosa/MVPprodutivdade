export default {
  normalizarVariedade(txt) {
    return (txt || "")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")      // remove acentos/ç
      .replace(/[^A-Za-z0-9\s\-\_\.\/]/g, " ")
      .replace(/\s+/g, " ")
      .toUpperCase();
  },

  async salvarVariedade() {
    const cultura = selCulturaCad.selectedOptionValue;
    const nomeRaw = inpNomeVar.text;

    if (!cultura) { showAlert("Selecione a cultura.", "warning"); return; }

    const nome = this.normalizarVariedade(nomeRaw);
    if (!nome) { showAlert("Informe o nome da variedade.", "warning"); return; }

    try {
      const res = await qVariedadeCreate.run({ cultura, nome });

      // com DO NOTHING + RETURNING, duplicado tende a retornar []
      if (!res || res.length === 0) {
        showAlert("Essa variedade já está cadastrada.", "warning");
        return;
      }

      await qVariedadesList.run();

      showAlert("Variedade cadastrada!", "success");
      inpNomeVar.setValue("");
      closeModal("mdlCadastroVar");
    } catch (e) {
      showAlert(e?.message || "Erro ao cadastrar", "error");
    }
  }
};