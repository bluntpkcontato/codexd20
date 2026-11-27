const fs = require('fs/promises');
const path = require('path');

async function getApiKey() {
  try {
    const envPath = path.join(__dirname, 'frontend', '.env.local');
    const content = await fs.readFile(envPath, 'utf-8');
    const match = content.match(/AI_TEXT_API_KEY=(.*)/);
    return match ? match[1].trim() : null;
  } catch {
    return null;
  }
}

async function translateBatch(apiKey, texts, context) {
  const prompt = `Traduza as seguintes descrições de RPG D&D do inglês para o português de forma altamente literária, épica e no tom oficial de D&D (fantasia sombria, estilo Baldur's Gate e Diablo). 
Retorne APENAS um array JSON de strings com as traduções na mesma ordem.

Textos a traduzir:
${JSON.stringify(texts, null, 2)}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: 'Você é um tradutor especialista em localização de jogos de RPG de fantasia medieval (como Baldur\'s Gate 3). Retorne apenas JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI error: ${response.statusText}`);
    }

    const resData = await response.json();
    const parsed = JSON.parse(resData.choices[0].message.content);
    // Supposing it returns { translations: [...] } or direct array
    return parsed.translations || Object.values(parsed)[0] || [];
  } catch (e) {
    console.error("Erro na tradução do lote:", e.message);
    return texts; // fallback to original English in case of error
  }
}

async function main() {
  const apiKey = await getApiKey();
  if (!apiKey || apiKey === "your-text-ai-key-here" || apiKey === "") {
    console.log("❌ Chave AI_TEXT_API_KEY ausente ou não configurada no frontend/.env.local.");
    console.log("Insira uma chave da OpenAI para prosseguir com a tradução automática por IA.");
    return;
  }

  const dataDir = path.join(__dirname, 'frontend', 'src', 'data');
  
  // 1. Traduzir Classes
  console.log("⏳ Traduzindo classes...");
  const classesRaw = await fs.readFile(path.join(dataDir, 'classes_pt.json'), 'utf-8');
  const classes = JSON.parse(classesRaw);
  
  const classDescriptions = classes.map(c => c.desc);
  console.log(`Enviando ${classDescriptions.length} descrições de classes para tradução...`);
  const translatedClassDescs = await translateBatch(apiKey, classDescriptions, "classes");
  
  if (translatedClassDescs && translatedClassDescs.length === classes.length) {
    classes.forEach((c, idx) => {
      c.desc = translatedClassDescs[idx];
    });
    await fs.writeFile(path.join(dataDir, 'classes_pt.json'), JSON.stringify(classes, null, 2), 'utf-8');
    console.log("✅ Classes traduzidas com sucesso!");
  } else {
    console.log("⚠️ Falha ao parear traduções das classes. Mantendo originais.");
  }

  // 2. Traduzir Magias em lotes de 15
  console.log("\n⏳ Traduzindo magias em lotes...");
  const spellsRaw = await fs.readFile(path.join(dataDir, 'spells_pt.json'), 'utf-8');
  const spells = JSON.parse(spellsRaw);
  
  const batchSize = 15;
  for (let i = 0; i < spells.length; i += batchSize) {
    const batch = spells.slice(i, i + batchSize);
    console.log(`Processando lote de magias: ${i + 1} até ${Math.min(i + batchSize, spells.length)} de ${spells.length}...`);
    
    const descriptions = batch.map(s => s.description);
    const translated = await translateBatch(apiKey, descriptions, "spells");
    
    if (translated && translated.length === batch.length) {
      batch.forEach((item, idx) => {
        item.description = translated[idx];
      });
      console.log(`Lote ${i / batchSize + 1} traduzido.`);
    } else {
      console.log(`⚠️ Falha no lote ${i / batchSize + 1}. Mantendo descrições originais deste lote.`);
    }
    // Salva a cada lote para não perder progresso
    await fs.writeFile(path.join(dataDir, 'spells_pt.json'), JSON.stringify(spells, null, 2), 'utf-8');
    
    // Atraso de 500ms entre chamadas
    await new Promise(r => setTimeout(r, 500));
  }
  
  console.log("\n🎉 TRADUÇÃO COMPLETA DOS CONTEÚDOS FINALIZADA COM SUCESSO!");
}

main().catch(console.error);
