// Preset Mind Map structures for high-fidelity showcases
export const PRESETS = {
  fotosintese: {
    title: "Fotossíntese",
    text: "A fotossíntese é o processo pelo qual plantas, algas e algumas bactérias transformam luz solar, água e CO₂ em glicose e oxigênio. Ela ocorre nos cloroplastos e é essencial para a vida na Terra.",
    tree: {
      id: "root",
      label: "Fotossíntese",
      details: "Processo bioquímico vital de conversão de energia luminosa em energia química.",
      color: "#10b981", // Emerald
      children: [
        {
          id: "insumos",
          label: "Insumos (Reagentes)",
          details: "Elementos necessários para iniciar o processo fotossintético.",
          color: "#3b82f6",
          children: [
            { id: "luz", label: "Luz Solar", details: "Fótons absorvidos pela clorofila.", color: "#eab308" },
            { id: "agua", label: "Água (H₂O)", details: "Absorvida pelas raízes a partir do solo.", color: "#60a5fa" },
            { id: "co2", label: "Gás Carbônico (CO₂)", details: "Capturado da atmosfera pelos estômatos.", color: "#9ca3af" }
          ]
        },
        {
          id: "produtos",
          label: "Produtos",
          details: "Substâncias resultantes da reação química.",
          color: "#f59e0b",
          children: [
            { id: "glicose", label: "Glicose", details: "Açúcar simples utilizado como fonte de energia da planta.", color: "#fbbf24" },
            { id: "oxigenio", label: "Oxigênio (O₂)", details: "Subproduto liberado na atmosfera para respiração aeróbica.", color: "#38bdf8" }
          ]
        },
        {
          id: "local",
          label: "Localização",
          details: "Estruturas celulares onde a mágica acontece.",
          color: "#8b5cf6",
          children: [
            { id: "cloroplastos", label: "Cloroplastos", details: "Organelas ricas em pigmentos verdes nas células vegetais.", color: "#a78bfa" },
            { id: "clorofila", label: "Clorofila", details: "Pigmento responsável por absorver a luz solar (azul e vermelha).", color: "#34d399" }
          ]
        },
        {
          id: "organismos",
          label: "Organismos Produtores",
          details: "Seres autotróficos fotossintetizantes.",
          color: "#ec4899",
          children: [
            { id: "plantas", label: "Plantas", details: "Reino Plantae, terrestres e aquáticas.", color: "#f472b6" },
            { id: "algas", label: "Algas", details: "Fito-plâncton e algas macroscópicas.", color: "#fb7185" },
            { id: "cianobacterias", label: "Cianobactérias", details: "Procariontes aquáticos fotossintetizantes.", color: "#fda4af" }
          ]
        },
        {
          id: "importancia",
          label: "Importância",
          details: "Impacto ecológico e global da fotossíntese.",
          color: "#14b8a6",
          children: [
            { id: "oxigenacao", label: "Oxigenação", details: "Manutenção do nível de O₂ na atmosfera terrestre.", color: "#2dd4bf" },
            { id: "cadeia", label: "Cadeia Alimentar", details: "Base energética de quase todos os ecossistemas do planeta.", color: "#5eead4" }
          ]
        }
      ]
    }
  },
  sistema_solar: {
    title: "Sistema Solar",
    text: "O Sistema Solar é formado pelo Sol e corpos celestes sob sua atração gravitacional. Ele conta com 8 planetas divididos em terrestres (Mercúrio, Vênus, Terra, Marte) e gasosos (Júpiter, Saturno, Urano, Netuno), além de asteroides e cometas.",
    tree: {
      id: "root",
      label: "Sistema Solar",
      details: "Nosso sistema planetário localizado no braço de Órion na Via Láctea.",
      color: "#f97316", // Orange
      children: [
        {
          id: "sol",
          label: "Sol",
          details: "Estrela central tipo anã amarela, concentra 99,8% de toda a massa do sistema.",
          color: "#eab308",
          children: [
            { id: "fusao", label: "Fusão Nuclear", details: "Transformação de Hidrogênio em Hélio gerando calor e luz.", color: "#fef08a" },
            { id: "gravidade", label: "Gravidade Solar", details: "Mantém todos os corpos celestes em órbita.", color: "#fde047" }
          ]
        },
        {
          id: "terrestres",
          label: "Planetas Terrestres",
          details: "Planetas internos rochosos com superfícies sólidas e menor diâmetro.",
          color: "#ef4444",
          children: [
            { id: "mercurio", label: "Mercúrio", details: "O mais próximo do Sol e menor de todos.", color: "#f87171" },
            { id: "venus", label: "Vênus", details: "Atmosfera densa de CO₂; o mais quente do sistema.", color: "#fb923c" },
            { id: "terra", label: "Terra", details: "Único com água líquida abundante e vida confirmada.", color: "#60a5fa" },
            { id: "marte", label: "Marte", details: "Solo rico em óxido de ferro; possui água congelada.", color: "#f87171" }
          ]
        },
        {
          id: "gasosos",
          label: "Gigantes Gasosos",
          details: "Planetas externos de grande porte compostos majoritariamente de Hidrogênio e Hélio.",
          color: "#3b82f6",
          children: [
            { id: "jupiter", label: "Júpiter", details: "Maior planeta; possui a Grande Mancha Vermelha (supertempestade).", color: "#93c5fd" },
            { id: "saturno", label: "Saturno", details: "Famoso pelo seu vasto sistema de anéis de gelo e rocha.", color: "#a5f3fc" },
            { id: "urano", label: "Urano", details: "Planeta gelado com rotação lateral extremamente inclinada.", color: "#38bdf8" },
            { id: "netuno", label: "Netuno", details: "Planeta azul mais distante do Sol; ventos supersônicos.", color: "#1e3a8a" }
          ]
        },
        {
          id: "menores",
          label: "Corpos Menores",
          details: "Outros objetos em órbita solar.",
          color: "#6b7280",
          children: [
            { id: "asteroides", label: "Cinturão de Asteroides", details: "Milhares de rochas entre Marte e Júpiter.", color: "#9ca3af" },
            { id: "anoes", label: "Planetas Anões", details: "Corpos arredondados sem órbita limpa, como Plutão e Ceres.", color: "#d1d5db" },
            { id: "cometas", label: "Cometas", details: "Gelo e poeira que criam caudas brilhantes ao se aproximar do Sol.", color: "#e5e7eb" }
          ]
        }
      ]
    }
  },
  inteligencia_artificial: {
    title: "Inteligência Artificial",
    text: "A Inteligência Artificial (IA) é o campo da ciência da computação focado em sistemas inteligentes. Ela engloba Machine Learning (aprendizado supervisionado e não supervisionado) e Deep Learning (redes neurais e LLMs), com aplicações na medicina, finanças e robótica.",
    tree: {
      id: "root",
      label: "Inteligência Artificial",
      details: "Simulação de inteligência humana por máquinas e sistemas de computação.",
      color: "#8b5cf6", // Purple
      children: [
        {
          id: "ml",
          label: "Machine Learning",
          details: "Algoritmos que aprendem padrões a partir de dados históricos sem programação direta.",
          color: "#3b82f6",
          children: [
            { id: "supervisionado", label: "Supervisionado", details: "Treinado com dados de entrada e saída rotulados (ex: classificação).", color: "#60a5fa" },
            { id: "nao_supervisionado", label: "Não Supervisionado", details: "Agrupamento automático de dados sem rótulos (Clustering).", color: "#93c5fd" },
            { id: "reforco", label: "Aprendizado por Reforço", details: "Agente aprende por tentativa e erro via recompensas/punições.", color: "#bfdbfe" }
          ]
        },
        {
          id: "dl",
          label: "Deep Learning",
          details: "Subcampo do ML baseado em Redes Neurais Artificiais multicamadas.",
          color: "#a855f7",
          children: [
            { id: "llm", label: "LLMs", details: "Modelos de Linguagem Gigantes, como GPT e Claude, que geram textos complexos.", color: "#c084fc" },
            { id: "visao", label: "Visão Computacional", details: "Processamento e reconhecimento de imagens e vídeos (CNNs).", color: "#e9d5ff" }
          ]
        },
        {
          id: "aplicacoes",
          label: "Aplicações Práticas",
          details: "Onde a IA impacta a sociedade.",
          color: "#10b981",
          children: [
            { id: "medicina", label: "Saúde & Medicina", details: "Diagnósticos médicos de precisão e descoberta de novos fármacos.", color: "#34d399" },
            { id: "automacao", label: "Veículos Autônomos", details: "Navegação por sensores e tomada de decisões em tempo real.", color: "#6ee7b7" },
            { id: "financas", label: "Finanças", details: "Previsões de mercado e sistemas avançados de prevenção a fraudes.", color: "#a7f3d0" }
          ]
        },
        {
          id: "desafios",
          label: "Desafios Éticos",
          details: "Principais preocupações e limites para o desenvolvimento saudável da IA.",
          color: "#ef4444",
          children: [
            { id: "vies", label: "Viés de Dados", details: "Algoritmos reproduzindo preconceitos contidos nos dados de treino.", color: "#f87171" },
            { id: "alucinacao", label: "Alucinações", details: "Modelos de linguagem gerando fatos e dados incorretos com convicção.", color: "#fca5a5" },
            { id: "privacidade", label: "Privacidade", details: "Uso indevido de dados pessoais no treinamento de modelos.", color: "#fee2e2" }
          ]
        }
      ]
    }
  }
};

const PORTUGUESE_STOPWORDS = new Set([
  "a", "o", "as", "os", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas", 
  "para", "por", "com", "se", "um", "uma", "uns", "umas", "que", "e", "ou", "o", "ao", 
  "aos", "pelo", "pela", "pelos", "pelas", "num", "numa", "neste", "nesta", "nestes", 
  "nestas", "aquele", "aquela", "aqueles", "aquelas", "isso", "isto", "aquilo", 
  "esta", "este", "estes", "estas", "sua", "seu", "suas", "seus", "como", "esta", 
  "tambem", "ele", "ela", "eles", "elas", "me", "te", "nos", "vos", "lhe", "lhes",
  "um", "uma", "mais", "menos", "muito", "pouco", "cada", "outro", "outra", "outros"
]);

// Cleans words by removing punctuation and converting to lowercase
function cleanWord(word) {
  return word.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?"'’]/g, "").trim();
}

// Parses bullet point markdown lists (Indented syntax)
function parseListSyntax(text) {
  const lines = text.split("\n").filter(l => l.trim().length > 0);
  const nodes = [];
  
  lines.forEach((line, index) => {
    // Determine level based on indentation (spaces or tabs)
    const leadingWhitespace = line.match(/^\s*/)[0];
    const level = leadingWhitespace.length;
    
    // Clean bullet characters
    const cleanContent = line.replace(/^\s*[-*+•\d.]+\s*/, "").trim();
    
    // Extract optional details separated by ":" or " - "
    let label = cleanContent;
    let details = "";
    const splitIndex = cleanContent.indexOf(":");
    if (splitIndex > -1) {
      label = cleanContent.slice(0, splitIndex).trim();
      details = cleanContent.slice(splitIndex + 1).trim();
    } else {
      const hyphenIndex = cleanContent.indexOf(" - ");
      if (hyphenIndex > -1) {
        label = cleanContent.slice(0, hyphenIndex).trim();
        details = cleanContent.slice(hyphenIndex + 3).trim();
      }
    }
    
    nodes.push({
      id: `list-node-${index}`,
      label,
      details,
      level,
      children: []
    });
  });
  
  if (nodes.length === 0) return null;
  
  // Arrange flat list into hierarchical tree structure
  const root = nodes[0];
  root.id = "root";
  root.color = "#8b5cf6"; // Root color
  
  // Stack to track parents at different indentation levels
  const stack = [{ level: root.level, node: root }];
  
  for (let i = 1; i < nodes.length; i++) {
    const currentNode = nodes[i];
    
    // Pop elements from stack until we find a parent with strictly less indentation level
    while (stack.length > 0 && stack[stack.length - 1].level >= currentNode.level) {
      stack.pop();
    }
    
    const parent = stack[stack.length - 1] ? stack[stack.length - 1].node : root;
    
    // Assign color based on depth
    const depth = stack.length;
    const colors = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];
    currentNode.color = colors[depth % colors.length];
    
    parent.children.push(currentNode);
    stack.push({ level: currentNode.level, node: currentNode });
  }
  
  return root;
}

// Parses standard prose into a tree structure
function parseProseSyntax(text) {
  // Normalize line breaks
  const normalizedText = text.replace(/\n+/g, " ");
  
  // Split into sentences
  const sentences = normalizedText.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
  
  if (sentences.length === 0) {
    return {
      id: "root",
      label: "Vazio",
      details: "Nenhum texto inserido",
      color: "#6b7280",
      children: []
    };
  }
  
  // Define Root Node
  let rootLabel = "Tópico Principal";
  let rootDetails = sentences[0];
  
  // Try to find a subject in the first sentence
  // Commonly: "A fotossíntese é..." or "O Sistema Solar consiste em..."
  const copulas = [" é ", " são ", " consiste em ", " refere-se a ", " define-se como "];
  for (const copula of copulas) {
    const idx = sentences[0].indexOf(copula);
    if (idx > -1) {
      rootLabel = sentences[0].substring(0, idx).trim();
      // Remove articles from root label
      rootLabel = rootLabel.replace(/^(A|O|As|Os|Uma|Um)\s+/gi, "");
      // Capitalize first letter
      rootLabel = rootLabel.charAt(0).toUpperCase() + rootLabel.slice(1);
      rootDetails = sentences[0].substring(idx + copula.length).trim();
      break;
    }
  }
  
  // If first sentence is very short, make it the root
  if (sentences[0].split(/\s+/).length <= 4) {
    rootLabel = sentences[0].replace(/[.:;]/g, "");
    rootDetails = sentences[1] || "Mapa mental gerado a partir do texto.";
  }
  
  const root = {
    id: "root",
    label: rootLabel,
    details: rootDetails,
    color: "#6366f1", // Indigo
    children: []
  };
  
  // Relations keywords and how to group details
  const relPatterns = [
    { keys: [" ocorre em ", " ocorre nos ", " acontece em "], category: "Localização", color: "#8b5cf6" },
    { keys: [" transformam ", " converte ", " transforma ", " produz ", " gera "], category: "Processo/Ação", color: "#10b981" },
    { keys: [" composto por ", " formado por ", " consiste em ", " engloba ", " conta com "], category: "Composição", color: "#3b82f6" },
    { keys: [" essencial para ", " importância ", " importante para "], category: "Importância", color: "#f59e0b" },
    { keys: [" dividido em ", " tipos de ", " categorias "], category: "Classificação", color: "#ec4899" }
  ];
  
  // Helper to categorize details in subsequent sentences
  const categories = {};
  
  sentences.forEach((sentence, idx) => {
    // Skip first sentence if we used it fully for root
    if (idx === 0 && rootLabel !== "Tópico Principal") return;
    
    let matched = false;
    
    // Check sentence against relation patterns
    for (const pattern of relPatterns) {
      for (const key of pattern.keys) {
        const keyIdx = sentence.toLowerCase().indexOf(key);
        if (keyIdx > -1) {
          const subject = sentence.substring(0, keyIdx).trim();
          const target = sentence.substring(keyIdx + key.length).trim();
          
          let categoryName = pattern.category;
          if (!categories[categoryName]) {
            categories[categoryName] = {
              id: `cat-${categoryName.toLowerCase().replace(/\s+/g, "-")}`,
              label: categoryName,
              details: `Informações sobre ${categoryName.toLowerCase()}`,
              color: pattern.color,
              children: []
            };
            root.children.push(categories[categoryName]);
          }
          
          // Split target details by commas or "e" to make sub-nodes
          const parts = target.split(/,| e /).map(p => p.replace(/^(algumas|alguns|vários|várias|muitos|muitas)\s+/gi, "").trim()).filter(p => p.length > 2);
          
          parts.forEach((part, pIdx) => {
            // Capitalize subnode
            const subLabel = part.charAt(0).toUpperCase() + part.slice(1).replace(/\.$/, "");
            categories[categoryName].children.push({
              id: `subnode-${idx}-${pIdx}`,
              label: subLabel.split(" (")[0], // Use short name for label
              details: subLabel,
              color: adjustColorBrightness(pattern.color, 20)
            });
          });
          
          matched = true;
          break;
        }
      }
      if (matched) break;
    }
    
    // Fallback: If no keywords matched, extract main entities of this sentence
    if (!matched && sentence.length > 10) {
      const words = sentence.split(/\s+/);
      // Find capitalized words or high-length nouns
      const candidateNouns = words
        .map(w => cleanWord(w))
        .filter(w => w.length > 4 && !PORTUGUESE_STOPWORDS.has(w));
      
      if (candidateNouns.length > 0) {
        // Group under general "Detalhes" or "Outros Aspectos"
        const catName = "Aspectos Gerais";
        if (!categories[catName]) {
          categories[catName] = {
            id: "cat-gerais",
            label: catName,
            details: "Detalhes adicionais e contextos extraídos.",
            color: "#6b7280", // Gray
            children: []
          };
          root.children.push(categories[catName]);
        }
        
        // Take the top candidate nouns and make a child node
        const label = candidateNouns[0].charAt(0).toUpperCase() + candidateNouns[0].slice(1);
        categories[catName].children.push({
          id: `fallback-node-${idx}`,
          label: label,
          details: sentence,
          color: "#9ca3af"
        });
      }
    }
  });
  
  // If no categories were created, build a flat list of sentences as details
  if (root.children.length === 0) {
    sentences.forEach((sentence, idx) => {
      if (sentence.length < 5) return;
      root.children.push({
        id: `flat-detail-${idx}`,
        label: `Informação ${idx + 1}`,
        details: sentence,
        color: "#3b82f6"
      });
    });
  }
  
  return root;
}

// Adjusts color brightness for subnodes to create nice depth
function adjustColorBrightness(hex, percent) {
  let num = parseInt(hex.replace("#", ""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
  return "#" + (0x1000000 + (R<255?R<0?0:R:255)*0x10000 + (G<255?G<0?0:G:255)*0x100 + (B<255?B<0?0:B:255)).toString(16).slice(1);
}

// Main parser function
export function parseTextToMindMap(text) {
  if (!text || text.trim().length === 0) return null;
  
  // Check if it matches preset text exactly (ignoring spacing)
  const normalizedInput = text.trim().replace(/\s+/g, " ").toLowerCase();
  for (const key of Object.keys(PRESETS)) {
    const preset = PRESETS[key];
    const normalizedPreset = preset.text.trim().replace(/\s+/g, " ").toLowerCase();
    if (normalizedInput === normalizedPreset || normalizedInput.includes(normalizedPreset.slice(0, 30))) {
      return JSON.parse(JSON.stringify(preset.tree)); // return a deep copy
    }
  }
  
  // If text starts with bullet points, use markdown outline parser
  if (/^\s*[-*+•\d.]/m.test(text)) {
    return parseListSyntax(text);
  }
  
  // Otherwise, use our prose parser
  return parseProseSyntax(text);
}
