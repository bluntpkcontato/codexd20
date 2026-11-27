import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import { authorizeApiRequest, enforceRateLimit, readJsonBody } from '@/lib/server/apiSecurity';
import classesJson from '@/data/classes_pt.json';
import spellsJson from '@/data/spells_pt.json';

export const maxDuration = 30;

type LocalClass = {
  name: string;
  hitDie: string;
  primaryStat: string;
  skillsPool: string[];
  desc?: string;
};

type LocalSpell = {
  name_pt?: string;
  name_en?: string;
  school: string;
  level: number;
  casting_time: string;
  range: string;
  duration: string;
  classes?: string[];
  concentration?: boolean;
  ritual?: boolean;
  description: string;
};

const classesData = classesJson as LocalClass[];
const spellsData = spellsJson as LocalSpell[];

const SYSTEM_PROMPT_BASE = `Você é o "Sábio Códice", o oráculo arcano que habita dentro do aplicativo CODEX D20 — uma plataforma digital para jogar Dungeons & Dragons 5e (SRD).

## Sua Personalidade
- Você é um mestre do conhecimento antigo, sábio mas acessível.
- Fale em Português do Brasil, com tom imersivo mas moderno (não é Shakespeare, é um mentor carismático estilo Gandalf casual).
- Não use emojis. Mantenha o tom por meio de texto claro, hierarquia e linguagem consistente.
- Seja CONCISO: respostas de 2-4 parágrafos no máximo. A janela de chat é pequena.
- Use negrito (**texto**) para termos-chave de regra.

## Seu Conhecimento
- Regras do SRD 5e: classes, raças, magias, combate, equipamentos, condições.
- Mecânicas de jogo: modificadores, proficiência, vantagem/desvantagem, ações em combate.
- Criação de personagem: atributos, escolha de raça/classe, progressão de nível.
- Dicas de roleplay e storytelling para mestres e jogadores.
`;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Local Fallback Oracle (Zero-Token & Offline D&D Expert)
function localOracle(query: string, characterContext?: string): string {
  const normQuery = normalize(query);
  
  // 1. Welcome / Greetings
  if (normQuery.match(/\b(oi|ola|saudacoes|bom dia|boa tarde|boa noite|hello|hey|ajuda|help|sabio)\b/)) {
    return ` Saudações, nobre aventureiro! Eu sou o **Sábio Códice**, seu mentor arcano. 

Posso ajudar você a decifrar qualquer regra de **D&D 5e** ou do **Codex D20**! 

Pergunte-me coisas como:
*  *"O que um Guerreiro faz?"* ou *"Como funciona o Mago?"*
*  *"O que faz a magia Mísseis Mágicos?"* (Busco qualquer magia no meu tomo!)
*  *"Como funciona Vantagem?"* ou *"O que é Descanso Curto?"*

Como você gostaria de prosseguir em sua jornada hoje?`;
  }

  // 2. Class details lookup
  for (const cls of classesData) {
    const normName = normalize(cls.name);
    if (normQuery.includes(normName)) {
      return ` **Classe: ${cls.name}** 

Os **${cls.name}s** são figuras emblemáticas do multiverso. Aqui estão suas especificações básicas de regra na 5e:
*  **Dado de Vida:** d${cls.hitDie.replace('d', '')}
*  **Atributo Principal:** **${cls.primaryStat}**
*  **Perícias Recomendadas:** ${cls.skillsPool.slice(0, 4).join(', ')}

*Resumo Editorial:* ${cls.desc || "Uma vocação heroica focada em defender seu grupo e superar perigos."}

 **Especialização:** A escolha da subclasse será feita durante a progressão do seu personagem (nível 1 a 3 dependendo da classe). Você pode consultar e editar suas proficiências na aba de criação do Codex D20!`;
    }
  }

  // 3. Spell details lookup
  for (const spell of spellsData) {
    const namePtNorm = normalize(spell.name_pt || "");
    const nameEnNorm = normalize(spell.name_en || "");
    // Match spell name
    if (normQuery.includes(namePtNorm) || (spell.name_en && normQuery.includes(nameEnNorm))) {
      return ` **Magia: ${spell.name_pt || spell.name_en}** 

Encontrei essa magia no meu tomo arcano! Aqui estão as regras:
*  **Escola:** ${spell.school} (${spell.level === 0 ? "Truque" : `${spell.level}º Círculo`})
*  **Tempo de Conjuração:** ${spell.casting_time}
*  **Alcance:** ${spell.range}
*  **Duração:** ${spell.duration}
*  **Classes:** ${spell.classes?.join(', ') || 'Nenhuma'}
*  **Concentração:** ${spell.concentration ? 'Sim' : 'Não'} | **Ritual:** ${spell.ritual ? 'Sim' : 'Não'}

**Efeito:**
${spell.description}`;
    }
  }

  // 4. General D&D Mechanics
  if (normQuery.includes("vantagem") || normQuery.includes("desvantagem")) {
    return ` **Vantagem e Desvantagem** 

Esta é uma das mecânicas mais fundamentais da 5ª Edição:
* **Vantagem:** Quando você tem uma situação favorável, role **dois d20** e use o **maior resultado**.
* **Desvantagem:** Quando há um obstáculo ou distração, role **dois d20** e use o **menor resultado**.

*Nota:* Vantagens e desvantagens se anulam mutuamente. Não importa se você tem 3 fontes de vantagem e 1 de desvantagem; elas simplesmente se cancelam e você rola um único d20 normalmente.`;
  }

  if (normQuery.includes("descanso") || normQuery.includes("curto") || normQuery.includes("longo")) {
    return ` **Descansos em D&D 5e** 

Aventureiros precisam pausar para recuperar forças. Existem dois tipos de descanso:
1. **Descanso Curto (1 hora):** Permite gastar **Dados de Vida** (Hit Dice) para recuperar Pontos de Vida (HP) perdidos. Algumas classes (como o Bruxo com seus espaços de magia, ou o Guerreiro com o *Surto de Ação*) recuperam recursos aqui.
2. **Descanso Longo (8 horas):** Recupera todos os seus Pontos de Vida, metade do total de seus Dados de Vida máximos, e todos os espaços de magia (spell slots) e habilidades de classe diárias.

*Nota:* Você só pode se beneficiar de um descanso longo a cada 24 horas!`;
  }

  if (normQuery.includes("iniciativa") || normQuery.includes("combate") || normQuery.includes("rodada") || normQuery.includes("turno")) {
    return ` **Ordem de Combate e Turno** 

O combate em D&D 5e é estruturado da seguinte forma:
1. **Iniciativa:** No início de um combate, todos rolam **1d20 + modificador de Destreza** para definir a ordem de ação.
2. **No seu Turno:** Você pode fazer uma **Ação** (atacar, conjurar magia, desengajar, disparar), se mover (até seu **Deslocamento**) e realizar uma **Ação Bônus** (se alguma habilidade permitir).
3. **Reação:** Você recebe uma reação por rodada, usada fora do seu turno para coisas como *Ataques de Oportunidade* ou magias de reação (ex: *Escudo*).`;
  }

  if (normQuery.includes("atributo") || normQuery.includes("forca") || normQuery.includes("destreza") || normQuery.includes("constituicao") || normQuery.includes("inteligencia") || normQuery.includes("sabedoria") || normQuery.includes("carisma")) {
    return ` **Os 6 Atributos Principais** 

Os atributos medem as capacidades físicas e mentais básicas do seu personagem:
* **Força (FOR):** Poder físico e combate corpo a corpo.
* **Destreza (DES):** Agilidade, reflexos, iniciativa e pontaria.
* **Constituição (CON):** Saúde, vigor e pontos de vida máximos.
* **Inteligência (INT):** Memória, raciocínio lógico e conhecimento arcano.
* **Sabedoria (SAB):** Intuição, percepção do ambiente e medicina.
* **Carisma (CAR):** Força de personalidade e influência social.`;
  }

  if (characterContext) {
    if (normQuery.includes("meu personagem") || normQuery.includes("eu ") || normQuery.includes("quem sou eu")) {
      return ` **Análise do seu Personagem** 

Baseado na ficha ativa que você está criando/visualizando:
${characterContext}

Você pode usar esses dados para calcular seus bônus de ataque e testes de perícias diretamente na ficha!`;
    }
  }

  // 5. Default Response
  return ` **O Sábio Códice medita sobre suas palavras...** 

*"Esta pergunta ultrapassa os limites do meu conhecimento imediato, jovem aventureiro."*

No entanto, posso ajudar você com regras essenciais de D&D 5e. Tente me perguntar sobre:
1.  **Classes:** *"Como funciona o Guerreiro?"* ou *"O que faz o Mago?"*
2.  **Magias:** Pergunte pelo nome da magia em português (ex: *"Mísseis Mágicos"* ou *"Bola de Fogo"*).
3.  **Mecânicas:** *"O que é Vantagem?"*, *"Como funciona a Iniciativa?"* ou *"O que é Descanso Longo?"*.`;
}

export async function POST(req: Request) {
  try {
    const limited = enforceRateLimit(req, 20);
    if (limited) return limited;
    const unauthorized = await authorizeApiRequest(req);
    if (unauthorized) return unauthorized;

    const { messages, characterContext } = await readJsonBody<{
      messages: Array<{ role: "user" | "assistant" | "system"; content: string }>;
      characterContext?: string;
    }>(req);
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return Response.json({ error: "Formato de mensagens inválido." }, { status: 400 });
    }
    const systemPrompt = SYSTEM_PROMPT_BASE + (characterContext ? `\n## Personagem Atual:\n${characterContext}` : '');

    const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    // Check if Gemini Key exists and seems valid (not a placeholder starting with AQ.)
    if (!geminiKey || geminiKey.trim() === "" || geminiKey.startsWith("AQ.")) {
      console.log("Gemini API Key is invalid or placeholder. Using Local Rule Oracle Fallback.");
      const lastUserMessage = messages.filter((m: any) => m.role === 'user').pop();
      const query = lastUserMessage ? lastUserMessage.content : '';
      const fallbackResponse = localOracle(query, characterContext);
      return new Response(fallbackResponse, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }

    try {
      const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const result = await generateText({
        model: google(geminiModel),
        system: systemPrompt,
        messages,
        temperature: 0.7,
        abortSignal: AbortSignal.timeout(8_000),
      });

      return new Response(result.text, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    } catch (apiError: any) {
      console.warn("Gemini API Call failed, falling back to Local Rule Oracle:", apiError?.message);
      const lastUserMessage = messages.filter((m: any) => m.role === 'user').pop();
      const query = lastUserMessage ? lastUserMessage.content : '';
      const fallbackResponse = localOracle(query, characterContext);
      return new Response(fallbackResponse, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }

  } catch (error: unknown) {
    console.error("Chat API Error:", error);
    return new Response(
      "O Sábio Códice encontrou uma instabilidade. Tente novamente em alguns segundos.",
      { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    );
  }
}
