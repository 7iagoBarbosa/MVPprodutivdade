{{
  qUpsertVariedade.run({
    id: tblProdutividade.selectedRow.id,
    harvest_name: tblProdutividade.selectedRow.harvest_name,
    cultura: selCulturaModal.selectedOptionValue,     // <- AQUI
    variedade: selVariedadeModal.selectedOptionValue,
    produtividade: inpProdModal.text,
    area_ha: inpAreaModal.text,
    usuario: "tiago"
  })
  .then(() => {
    showAlert("Variedade adicionada!", "success");
    closeModal("mdlAddVar");
    return qListGrid.run();
  })
  .catch(e => showAlert(e.message || "Erro ao salvar", "error"))
}}
