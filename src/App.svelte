<script>
  import { onMount } from "svelte";
  import { 
    Brain, 
    Sun, 
    Moon, 
    Sparkles, 
    ChevronRight, 
    Download,
    FileCode2,
    FileText, 
    Lightbulb, 
    HelpCircle,
    Mic,
    MicOff
  } from "lucide-svelte";
  
  import { PRESETS, parseTextToMindMap } from "./lib/MindMapParser.js";
  import MindMapCanvas from "./lib/MindMapCanvas.svelte";
  import NodeDetailPanel from "./lib/NodeDetailPanel.svelte";

  // App state
  let isDarkMode = true;
  let activePresetKey = "fotosintese";
  let inputText = PRESETS.fotosintese.text;
  let tree = null;
  
  // Interactive nodes sync
  let selectedNode = null;
  let selectedNodeId = "root";
  let errorMsg = "";

  // Main voice dictation state
  let isListeningMain = false;
  let recognitionMain;

  // Bind selectedNodeId reactively to selectedNode
  $: selectedNodeId = selectedNode ? selectedNode.id : "root";

  // Bind theme class to document element reactively
  $: if (typeof document !== "undefined") {
    if (isDarkMode) {
      document.documentElement.classList.remove("light-theme");
    } else {
      document.documentElement.classList.add("light-theme");
    }
  }

  const STORAGE_KEY = "mindweaver_state_v1";

  // Initial parse on mount (with localStorage restore)
  onMount(() => {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        if (typeof saved.isDarkMode === "boolean") isDarkMode = saved.isDarkMode;
        if (typeof saved.inputText === "string") inputText = saved.inputText;
        if (saved.activePresetKey !== undefined) activePresetKey = saved.activePresetKey;
        if (saved.tree && saved.tree.label) {
          tree = saved.tree;
          return;
        }
      }
    } catch {
      // Ignore storage corruption
    }
    generateMindMap();
  });

  // Persist changes automatically
  $: if (typeof localStorage !== "undefined" && tree) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ isDarkMode, activePresetKey, inputText, tree })
      );
    } catch {
      // Ignore quota errors
    }
  }

  function treeToMarkdown(node, depth = 0) {
    const indent = "  ".repeat(depth);
    const prefix = depth === 0 ? "# " : `${indent}- `;
    const details = node.details ? ` — ${node.details}` : "";
    let out = `${prefix}${node.label}${details}\n`;
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        out += treeToMarkdown(child, depth + 1);
      }
    }
    return out;
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportAsMarkdown() {
    if (!tree) return;
    downloadTextFile("mindweaver-mapa.md", treeToMarkdown(tree), "text/markdown;charset=utf-8");
  }

  function exportAsJson() {
    if (!tree) return;
    downloadTextFile("mindweaver-mapa.json", JSON.stringify(tree, null, 2), "application/json;charset=utf-8");
  }

  function handleWindowKeydown(e) {
    if (e.key === "Escape" && selectedNode) {
      handleCloseDetails();
    }
  }

  // Parse text input to construct the hierarchical structure
  function generateMindMap() {
    try {
      errorMsg = "";
      const result = parseTextToMindMap(inputText);
      
      if (!result) {
        errorMsg = "Por favor, insira um texto válido para gerar o mapa mental.";
        return;
      }
      
      tree = result;
      selectedNode = null; // Clear detail panel on new generation
    } catch (e) {
      console.error(e);
      errorMsg = "Erro ao processar o texto. Tente simplificar a estrutura ou parágrafos.";
    }
  }

  // Load predefined presets
  function loadPreset(key) {
    activePresetKey = key;
    inputText = PRESETS[key].text;
    generateMindMap();
  }

  // Handle custom manual text area change
  function handleTextChange() {
    // If text diverges from active preset, remove active highlight
    if (activePresetKey && inputText !== PRESETS[activePresetKey].text) {
      activePresetKey = null;
    }
  }

  // Main voice dictation
  function toggleSpeechMain() {
    if (isListeningMain) {
      if (recognitionMain) recognitionMain.stop();
      isListeningMain = false;
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("O Reconhecimento de voz não é suportado neste navegador. Recomendamos o Google Chrome ou Microsoft Edge.");
      return;
    }

    try {
      recognitionMain = new SpeechRecognition();
      recognitionMain.lang = "pt-BR";
      recognitionMain.continuous = false;
      recognitionMain.interimResults = false;

      recognitionMain.onstart = () => {
        isListeningMain = true;
      };

      recognitionMain.onerror = (e) => {
        console.error("Speech Recognition Main Error:", e);
        isListeningMain = false;
      };

      recognitionMain.onend = () => {
        isListeningMain = false;
      };

      recognitionMain.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          inputText = inputText 
            ? inputText.trim() + " " + transcript 
            : transcript;
          handleTextChange();
        }
      };

      recognitionMain.start();
    } catch (err) {
      console.error(err);
      isListeningMain = false;
    }
  }

  // Detail panel handlers
  function handleSelectNode(node) {
    selectedNode = node;
  }

  function handleCloseDetails() {
    selectedNode = null;
  }

  // Edit details of node and update recursively
  function handleSaveDetails(nodeId, newDetails) {
    if (!tree) return;

    function recurse(currentNode) {
      if (currentNode.id === nodeId) {
        currentNode.details = newDetails;
        return true;
      }
      if (currentNode.children) {
        for (const child of currentNode.children) {
          if (recurse(child)) return true;
        }
      }
      return false;
    }

    recurse(tree);
    tree = { ...tree }; // trigger reactivity
    
    // Update selectedNode state to show the saved edits
    if (selectedNode && selectedNode.id === nodeId) {
      selectedNode = { ...selectedNode, details: newDetails };
    }
  }

  // Select node by ID (for connections navigation inside detail panel)
  function handleSelectNodeById(nodeId) {
    function findNode(currentNode) {
      if (currentNode.id === nodeId) return currentNode;
      if (currentNode.children) {
        for (const child of currentNode.children) {
          const found = findNode(child);
          if (found) return found;
        }
      }
      return null;
    }
    const result = findNode(tree);
    if (result) {
      selectedNode = result;
    }
  }

  // Add child concept
  function handleAddSubnode(parentId, label, details) {
    if (!tree) return;
    
    const uniqueId = `node-${Date.now()}`;
    
    function recurse(currentNode) {
      if (currentNode.id === parentId) {
        if (!currentNode.children) currentNode.children = [];
        currentNode.children.push({
          id: uniqueId,
          label,
          details: details || "",
          color: currentNode.color || "#8b5cf6",
          children: []
        });
        return true;
      }
      if (currentNode.children) {
        for (const child of currentNode.children) {
          if (recurse(child)) return true;
        }
      }
      return false;
    }

    recurse(tree);
    tree = { ...tree }; // trigger reactivity
    
    // Force refresh selected node reference to propagate state to panel
    if (selectedNode && selectedNode.id === parentId) {
      selectedNode = { ...selectedNode };
    }
  }

  // Delete node and its branches
  function handleDeleteNode(nodeId) {
    if (!tree) return;
    if (tree.id === nodeId) return;

    function recurse(currentNode) {
      if (currentNode.children) {
        const idx = currentNode.children.findIndex(child => child.id === nodeId);
        if (idx !== -1) {
          currentNode.children.splice(idx, 1);
          return true;
        }
        for (const child of currentNode.children) {
          if (recurse(child)) return true;
        }
      }
      return false;
    }

    recurse(tree);
    tree = { ...tree }; // trigger reactivity
    selectedNode = null; // Close panel
  }

  // Change branch color (propagates down the hierarchy)
  function handleChangeColor(nodeId, newColor) {
    if (!tree) return;

    function setBranchColor(node, color) {
      node.color = color;
      if (node.children) {
        node.children.forEach(child => setBranchColor(child, color));
      }
    }

    function recurse(currentNode) {
      if (currentNode.id === nodeId) {
        setBranchColor(currentNode, newColor);
        return true;
      }
      if (currentNode.children) {
        for (const child of currentNode.children) {
          if (recurse(child)) return true;
        }
      }
      return false;
    }

    recurse(tree);
    tree = { ...tree }; // trigger reactivity
    
    // Update selectedNode state
    if (selectedNode && selectedNode.id === nodeId) {
      selectedNode = { ...selectedNode, color: newColor };
    }
  }
</script>

<svelte:window on:keydown={handleWindowKeydown} />

<!-- Header bar -->
<header>
  <div class="brand">
    <div class="brand-icon">
      <Brain size={22} />
    </div>
    <span class="brand-title">MindWeaver</span>
  </div>

  <div class="header-actions" style="display: flex; align-items: center; gap: 8px;">
    <button
      class="theme-toggle-btn"
      on:click={exportAsMarkdown}
      disabled={!tree}
      title="Exportar mapa mental como Markdown (.md)"
      aria-label="Exportar como Markdown"
      style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; width: auto; padding: 0 10px;"
    >
      <Download size={15} />
      <span>.MD</span>
    </button>
    <button
      class="theme-toggle-btn"
      on:click={exportAsJson}
      disabled={!tree}
      title="Exportar estrutura como JSON (.json)"
      aria-label="Exportar como JSON"
      style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; width: auto; padding: 0 10px;"
    >
      <FileCode2 size={15} />
      <span>.JSON</span>
    </button>
    <button 
      class="theme-toggle-btn" 
      on:click={() => isDarkMode = !isDarkMode} 
      title={isDarkMode ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
      aria-label={isDarkMode ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
    >
      {#if isDarkMode}
        <Sun size={18} />
      {:else}
        <Moon size={18} />
      {/if}
    </button>
  </div>
</header>

<!-- Main workspace -->
<div class="workspace">
  <!-- Left control sidebar -->
  <aside class="sidebar">
    <div class="sidebar-scrollable">
      
      <!-- Presets Selector -->
      <div>
        <h4 class="section-title">
          <Lightbulb size={14} />
          <span>Presets para Demonstrar</span>
        </h4>
        <div class="presets-grid">
          {#each Object.keys(PRESETS) as key}
            <button 
              class="preset-card" 
              class:active={activePresetKey === key}
              on:click={() => loadPreset(key)}
            >
              <div class="preset-info">
                <span class="preset-name">{PRESETS[key].title}</span>
                <span class="preset-desc">Ver mapa mental estruturado</span>
              </div>
              <ChevronRight class="preset-icon" size={14} />
            </button>
          {/each}
        </div>
      </div>

      <!-- Text Inputs area -->
      <div class="text-area-container">
        <h4 class="section-title" style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <FileText size={14} />
            <span>Texto ou Anotações</span>
          </div>
          
          <!-- Mic dictate button -->
          <button 
            class="sidebar-mic-btn"
            class:listening={isListeningMain}
            on:click={toggleSpeechMain}
            title={isListeningMain ? "Ouvindo... Clique para pausar" : "Falar texto por voz"}
            type="button"
          >
            {#if isListeningMain}
              <MicOff size={12} />
              <span class="sidebar-pulse-ring"></span>
            {:else}
              <Mic size={12} />
            {/if}
          </button>
        </h4>
        
        <textarea 
          class="input-text-area"
          bind:value={inputText}
          on:input={handleTextChange}
          on:keydown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              generateMindMap();
            }
          }}
          placeholder="Cole seu texto aqui ou monte uma lista identada... (Ctrl+Enter para gerar)"
          rows={11}
          aria-label="Texto de entrada para o mapa mental"
        ></textarea>
        
        {#if errorMsg}
          <div style="color: #ef4444; font-size: 11px; margin-top: 6px; font-weight: 500;">
            {errorMsg}
          </div>
        {/if}
      </div>

      <!-- Action trigger button -->
      <button class="btn-generate" on:click={generateMindMap}>
        <Sparkles size={16} />
        <span>Gerar Mapa Mental</span>
      </button>

      <!-- Advanced Tips -->
      <div class="tips-card">
        <div class="tips-title">
          <HelpCircle size={12} style="display: inline; vertical-align: middle; margin-right: 4px;" />
          <span>Dicas & Formatos Suportados</span>
        </div>
        <ul class="tips-list">
          <li><strong>Texto corrido:</strong> Escreva parágrafos normais. A inteligência do app detecta os sujeitos e ações automaticamente.</li>
          <li><strong>Listas organizadas (Markdown):</strong> Use recuos de espaços ou tabulações para desenhar hierarquias precisas:
            <pre style="font-family: var(--mono-font); font-size: 9.5px; margin-top: 4px; background: rgba(0,0,0,0.15); padding: 4px 6px; border-radius: 4px; color: var(--text-secondary);">
Planeta Terra
 - Continente Americano
   - Brasil: Capital Brasília
 - Continente Europeu</pre>
          </li>
          <li><strong>Interativo:</strong> Arraste nós com o mouse, amplie a tela com a roda do mouse e clique nos círculos <code style="font-family: var(--mono-font); color: var(--accent-purple);">+</code> / <code style="font-family: var(--mono-font); color: var(--accent-purple);">-</code> para expandir/recolher subcategorias!</li>
        </ul>
      </div>

    </div>
  </aside>

  <!-- Right canvas visualizer -->
  <main class="canvas-wrapper">
    {#if tree}
      <MindMapCanvas 
        {tree} 
        {isDarkMode} 
        onSelectNode={handleSelectNode} 
        bind:selectedNodeId
      />
    {/if}

    <!-- Slide-in Details sidebar -->
    {#if selectedNode}
      <NodeDetailPanel 
        {selectedNode} 
        {tree}
        {isDarkMode}
        onClose={handleCloseDetails} 
        onSaveDetails={handleSaveDetails}
        onSelectNodeById={handleSelectNodeById}
        onAddSubnode={handleAddSubnode}
        onDeleteNode={handleDeleteNode}
        onChangeColor={handleChangeColor}
      />
    {/if}
  </main>
</div>

<style>
  .sidebar-mic-btn {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.05);
    color: var(--text-secondary);
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    transition: all 0.2s ease;
    padding: 0;
  }
  
  :global(.light-theme) .sidebar-mic-btn {
    background: rgba(0, 0, 0, 0.03);
    border-color: rgba(0, 0, 0, 0.05);
    color: var(--text-secondary);
  }
  
  .sidebar-mic-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: var(--text-primary);
  }
  
  :global(.light-theme) .sidebar-mic-btn:hover {
    background: rgba(0, 0, 0, 0.07);
  }
  
  .sidebar-mic-btn.listening {
    background: #ef4444;
    border-color: #ef4444;
    color: white !important;
    box-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
  }
  
  .sidebar-pulse-ring {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 1.5px solid #ef4444;
    animation: sidebarPulse 1.4s infinite;
    box-sizing: border-box;
  }
  
  @keyframes sidebarPulse {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    100% {
      transform: scale(1.6);
      opacity: 0;
    }
  }
</style>
