#!/usr/bin/env bash
# Baixa as fontes oficiais usadas pelo painel.
set -euo pipefail
destino="${1:-/tmp/saude-raw}"
mkdir -p "$destino"
cd "$destino"

baixar() {
  local url="$1"
  local arquivo="$2"
  if [[ ! -s "$arquivo" ]]; then
    curl -fL --retry 4 --retry-delay 4 --max-time 600 -o "$arquivo" "$url"
  fi
}

baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2024_csv.zip" sim2024.zip
baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2025_csv.zip" sim2025.zip
baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2024_csv.zip" sinasc2024.zip
baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2025_csv.zip" sinasc2025.zip
baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/saes/drac/CNES_Leito/csv/cnes_leitos_cadastrados_2026_csv.zip" leitos2026.zip
baixar "https://demas-dados-abertos.s3.amazonaws.com/csv/mgdi_ms_k5p.csv.zip" tmi.zip
baixar "https://demas-dados-abertos.s3.amazonaws.com/csv/mgdi_ms_939.csv.zip" mm5.zip
baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINAN/Dengue/csv/DENGBR24.csv.zip" dengue2024.zip
baixar "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINAN/Dengue/csv/DENGBR25.csv.zip" dengue2025.zip

curl -fL --retry 3 --max-time 180 -o aps202610.json \
  "https://relatorioaps-prd.saude.gov.br/cobertura/aps?nuCompFim=202610&nuCompInicio=202610&unidadeGeografica=MUNICIPIO"
curl -fL --retry 3 --max-time 120 -g -o municipios.json \
  "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"
curl -fL --retry 3 --max-time 180 -g -o pop2025.json \
  "https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/2025/variaveis/9324?localidades=N6[all]"
curl -fL --retry 3 --max-time 60 -g -o pop2025_br.json \
  "https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/2025/variaveis/9324?localidades=N1[all]"
curl -fL --retry 3 --max-time 60 -g -o pop2025_uf.json \
  "https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/2025/variaveis/9324?localidades=N3[all]"

echo "Arquivos em $destino. Em seguida: python3 scripts/baixar_gasto.py && python3 scripts/montar_dados.py && python3 scripts/montar_doencas.py"
