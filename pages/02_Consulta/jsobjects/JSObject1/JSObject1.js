SELECT *
FROM v_talhoes_mvp
WHERE ({{ this.params.farm_id }} IS NULL OR farm_id = {{ this.params.farm_id }})
  AND ({{ this.params.harvest_name }} IS NULL OR harvest_name = {{ this.params.harvest_name }})
  AND ({{ this.params.cultura }} IS NULL OR cultura = {{ this.params.cultura }})
ORDER BY farm_name, plot_name
LIMIT 2000;
