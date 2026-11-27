const fs = require('fs/promises');
const path = require('path');

const BASE_URL = 'https://www.dnd5eapi.co';
const DATA_DIR = path.join(__dirname, 'data');

// Função auxiliar para criar atraso (evitar rate limit da API)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchFromAPI(endpoint) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`);
    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`❌ Erro ao buscar ${endpoint}:`, error.message);
    return null;
  }
}

async function fetchDetails(resultsList, typeName) {
  const detailedData = [];
  console.log(`\n⏳ Buscando detalhes de ${resultsList.length} itens para '${typeName}'... isso pode levar um tempinho.`);
  
  for (let i = 0; i < resultsList.length; i++) {
    const item = resultsList[i];
    process.stdout.write(`\rBuscando ${typeName}: ${i + 1}/${resultsList.length} (${item.index})...`);
    
    const details = await fetchFromAPI(item.url);
    if (details) {
      // Mapeia para a estrutura que aceita tradução
      const mappedItem = {
        id: details.index,
        name_en: details.name,
        name_pt: "", // Pronto para tradução
        description_en: details.desc ? details.desc.join('\n') : (details.alignment || ""),
        description_pt: "", // Pronto para tradução
        raw_data: details // Guarda o dado original para referência futura
      };
      detailedData.push(mappedItem);
    }
    // Pequeno atraso para não engasgar a API pública
    await delay(50);
  }
  console.log(`\n✅ Concluído o fetch de ${typeName}!`);
  return detailedData;
}

async function seedDatabase() {
  try {
    // Garante que a pasta data exista
    await fs.mkdir(DATA_DIR, { recursive: true });

    const endpoints = [
      { key: 'classes', url: '/api/classes' },
      { key: 'races', url: '/api/races' },
      { key: 'spells', url: '/api/spells' }
    ];

    for (const ep of endpoints) {
      console.log(`\n==============================================`);
      console.log(`📥 Iniciando o seed para: ${ep.key.toUpperCase()}`);
      
      const listData = await fetchFromAPI(ep.url);
      if (!listData || !listData.results) {
        console.log(`⚠️ Falha ao obter a lista inicial de ${ep.key}. Pulando.`);
        continue;
      }

      // Se for magia, vamos pegar apenas as 20 primeiras para testar se não quiser esperar tudo.
      // Remova o .slice se quiser absolutamente todas (são mais de 300 magias).
      // const resultsToFetch = ep.key === 'spells' ? listData.results.slice(0, 50) : listData.results;
      const resultsToFetch = listData.results; 

      const details = await fetchDetails(resultsToFetch, ep.key);

      const filePath = path.join(DATA_DIR, `${ep.key}.json`);
      await fs.writeFile(filePath, JSON.stringify(details, null, 2), 'utf-8');
      console.log(`💾 Salvo com sucesso em: ${filePath}`);
    }

    console.log(`\n🎉 SEED FINALIZADO COM SUCESSO! Todos os arquivos estão na pasta 'data'.`);

  } catch (err) {
    console.error("🔥 Ocorreu um erro fatal no script de Seed:", err);
  }
}

seedDatabase();
