<script>
  import { 
    X, 
    Save, 
    Edit3, 
    MessageSquare, 
    Info, 
    Mic, 
    MicOff, 
    Plus, 
    Trash2, 
    Palette, 
    ChevronRight,
    CornerDownRight
  } from "lucide-svelte";
  import { fly } from "svelte/transition";

  export let selectedNode;
  export let tree;
  export let onClose;
  export let onSaveDetails;
  export let onSelectNodeById;
  export let onAddSubnode;
  export let onDeleteNode;
  export let onChangeColor;
  export let isDarkMode = true;

  let isEditing = false;
  let editableDetails = "";
  
  // Voice dictation state
  let isListening = false;
  let recognition;

  // Inline forms state
  let showAddForm = false;
  let newSubnodeLabel = "";
  let newSubnodeDetails = "";

  // Color preset options
  const colorPresets = [
    { name: "Purple", value: "#8b5cf6" },
    { name: "Indigo", value: "#6366f1" },
    { name: "Blue", value: "#3b82f6" },
    { name: "Emerald", value: "#10b981" },
    { name: "Orange", value: "#f97316" },
    { name: "Red", value: "#ef4444" },
    { name: "Pink", value: "#ec4899" }
  ];

  // Path & related nodes reactivity
  let pathNodes = [];
  let parentNode = null;
  let childNodes = [];

  // Helper to find path in tree
  function getPath(node, targetId, currentPath = []) {
    if (node.id === targetId) return [...currentPath, node];
    if (node.children) {
      for (const child of node.children) {
        const p = getPath(child, targetId, [...currentPath, node]);
        if (p) return p;
      }
    }
    return null;
  }

  // Helper to find node in tree
  function findNode(node, id) {
    if (node.id === id) return node;
    if (node.children) {
      for (const child of node.children) {
        const found = findNode(child, id);
        if (found) return found;
      }
    }
    return null;
  }

  // Reset local panel states and compute relationships when selectedNode changes
  $: if (selectedNode && tree) {
    editableDetails = selectedNode.details || "";
    isEditing = false;
    showAddForm = false;
    newSubnodeLabel = "";
    newSubnodeDetails = "";

    // Compute navigation relations
    pathNodes = getPath(tree, selectedNode.id) || [];
    parentNode = pathNodes.length > 1 ? pathNodes[pathNodes.length - 2] : null;
    
    const fullNode = findNode(tree, selectedNode.id);
    childNodes = fullNode && fullNode.children ? fullNode.children : [];
  }

  function handleSave() {
    onSaveDetails(selectedNode.id, editableDetails);
    isEditing = false;
  }

  function handleClose() {
    isEditing = false;
    if (isListening) toggleSpeech();
    onClose();
  }

  // Toggle voice dictation
  function toggleSpeech() {
    if (isListening) {
      if (recognition) recognition.stop();
      isListening = false;
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("O Reconhecimento de voz não é suportado neste navegador. Recomendamos o Google Chrome ou Microsoft Edge.");
      return;
    }

    try {
      recognition = new SpeechRecognition();
      recognition.lang = "pt-BR";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        isListening = true;
      };

      recognition.onerror = (e) => {
        console.error("Speech Recognition Error:", e);
        isListening = false;
      };

      recognition.onend = () => {
        isListening = false;
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          editableDetails = editableDetails 
            ? editableDetails.trim() + " " + transcript 
            : transcript;
        }
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      isListening = false;
    }
  }

  // Add child concept
  function handleAddSubnode() {
    if (!newSubnodeLabel.trim()) return;
    onAddSubnode(
      selectedNode.id, 
      newSubnodeLabel.trim(), 
      newSubnodeDetails.trim()
    );
    newSubnodeLabel = "";
    newSubnodeDetails = "";
    showAddForm = false;
  }

  // Delete node
  function handleDelete() {
    if (selectedNode.id === "root" || selectedNode.id === tree.id) {
      alert("Não é possível remover o conceito raiz principal!");
      return;
    }
    if (confirm(`Tem certeza que deseja remover o conceito "${selectedNode.label}" e todos os seus subconceitos?`)) {
      onDeleteNode(selectedNode.id);
    }
  }

  // Change color
  function handleColorChange(colorValue) {
    onChangeColor(selectedNode.id, colorValue);
  }
</script>

{#if selectedNode}
  <div 
    class="detail-panel"
    class:dark={isDarkMode}
    transition:fly={{ x: 340, duration: 400, opacity: 0 }}
  >
    <!-- Header -->
    <div class="panel-header">
      <div class="title-container">
        <div 
          class="node-indicator" 
          style="background-color: {selectedNode.color}; color: {selectedNode.color}; box-shadow: 0 0 12px {selectedNode.color};"
        ></div>
        <h3 class="node-title">{selectedNode.label}</h3>
      </div>
      <button class="close-btn" on:click={handleClose} aria-label="Fechar painel">
        <X size={18} />
      </button>
    </div>

    <!-- Scrollable content -->
    <div class="panel-content">
      
      <!-- Breadcrumbs Path -->
      {#if pathNodes.length > 1}
        <div class="breadcrumbs-container">
          <div class="breadcrumbs">
            {#each pathNodes as pathNode, i}
              {#if i > 0}
                <ChevronRight size={10} class="separator" />
              {/if}
              <button 
                class="breadcrumb-item" 
                class:active={pathNode.id === selectedNode.id}
                on:click={() => onSelectNodeById(pathNode.id)}
              >
                {pathNode.label}
              </button>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Concept details explanation section -->
      <div class="details-section">
        <div class="details-header">
          <div class="details-title-row">
            <MessageSquare size={15} style="color: {selectedNode.color}" />
            <h4>Significado / Explicação</h4>
          </div>
          {#if !isEditing}
            <button class="edit-btn" on:click={() => isEditing = true} title="Editar detalhes">
              <Edit3 size={12} />
              <span>Editar</span>
            </button>
          {/if}
        </div>

        {#if isEditing}
          <div class="edit-container">
            <div class="textarea-wrapper">
              <textarea
                bind:value={editableDetails}
                placeholder="Digite a explicação deste conceito..."
                rows={5}
                aria-label="Editar detalhes do conceito"
              ></textarea>
              
              <!-- Voice Speech Mic Button -->
              <button 
                class="mic-dictate-btn" 
                class:listening={isListening}
                on:click={toggleSpeech}
                title={isListening ? "Ouvindo... Clique para pausar" : "Falar por voz"}
                type="button"
              >
                {#if isListening}
                  <MicOff size={16} />
                  <span class="pulse-ring"></span>
                {:else}
                  <Mic size={16} />
                {/if}
              </button>
            </div>
            
            <div class="edit-actions">
              <button class="btn-secondary" on:click={() => isEditing = false}>
                Cancelar
              </button>
              <button class="btn-primary" on:click={handleSave} style="background-color: {selectedNode.color}">
                <Save size={13} />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        {:else}
          <div class="details-text-box">
            {#if selectedNode.details}
              <p class="details-text">{selectedNode.details}</p>
            {:else}
              <p class="details-text empty">Nenhum detalhe disponível. Clique em "Editar" ou use a voz para adicionar uma descrição.</p>
            {/if}
          </div>
        {/if}
      </div>

      <!-- Related nodes and connections navigation -->
      <div class="related-section">
        <h4 class="sub-section-title">Conexões Relacionadas</h4>
        
        <!-- Parent Node Link -->
        <div class="related-group">
          <span class="group-label">Pai</span>
          {#if parentNode}
            <button 
              class="related-tag" 
              on:click={() => onSelectNodeById(parentNode.id)}
              style="border-color: {parentNode.color}25; background: {parentNode.color}08;"
            >
              <span class="tag-indicator" style="background-color: {parentNode.color}"></span>
              <span class="tag-text">{parentNode.label}</span>
            </button>
          {:else}
            <span class="no-related">Este é o conceito central (raiz).</span>
          {/if}
        </div>

        <!-- Direct Children nodes list -->
        <div class="related-group" style="margin-top: 12px;">
          <span class="group-label">Subconceitos ({childNodes.length})</span>
          {#if childNodes.length > 0}
            <div class="tags-grid">
              {#each childNodes as child}
                <button 
                  class="related-tag" 
                  on:click={() => onSelectNodeById(child.id)}
                  style="border-color: {child.color}25; background: {child.color}08;"
                >
                  <span class="tag-indicator" style="background-color: {child.color}"></span>
                  <span class="tag-text">{child.label}</span>
                </button>
              {/each}
            </div>
          {:else}
            <span class="no-related">Nenhum subconceito conectado.</span>
          {/if}
        </div>
      </div>

      <!-- Quick Actions section -->
      <div class="actions-section">
        <h4 class="sub-section-title">Ações Rápidas</h4>
        
        <!-- Change Color preset selection -->
        <div class="action-item">
          <span class="action-label">
            <Palette size={13} style="vertical-align: middle; margin-right: 4px;" />
            Cor do Ramo
          </span>
          <div class="colors-presets-row">
            {#each colorPresets as preset}
              <button 
                class="color-dot-btn"
                class:active={selectedNode.color === preset.value}
                style="background-color: preset.value; background: {preset.value};"
                on:click={() => handleColorChange(preset.value)}
                title={preset.name}
              >
                {#if selectedNode.color === preset.value}
                  <span class="dot-check">✓</span>
                {/if}
              </button>
            {/each}
          </div>
        </div>

        <!-- Add Child Concept Inline Form -->
        <div class="action-item" style="margin-top: 12px;">
          {#if !showAddForm}
            <button class="btn-action-outline" on:click={() => showAddForm = true}>
              <Plus size={14} />
              <span>Adicionar Subconceito</span>
            </button>
          {:else}
            <div class="inline-add-form" transition:fly={{ y: 20, duration: 250 }}>
              <div class="form-title">
                <CornerDownRight size={12} />
                <span>Novo Subconceito de {selectedNode.label}</span>
              </div>
              <input 
                type="text"
                placeholder="Título do subconceito..."
                bind:value={newSubnodeLabel}
                class="form-input"
              />
              <textarea 
                placeholder="Explicação/detalhes (opcional)..."
                bind:value={newSubnodeDetails}
                rows={2}
                class="form-textarea"
              ></textarea>
              <div class="form-actions">
                <button class="btn-form-cancel" on:click={() => showAddForm = false}>
                  Cancelar
                </button>
                <button class="btn-form-submit" on:click={handleAddSubnode} style="background-color: {selectedNode.color}">
                  Adicionar
                </button>
              </div>
            </div>
          {/if}
        </div>

        <!-- Remove Node concept -->
        {#if selectedNode.id !== "root" && selectedNode.id !== tree.id}
          <div class="action-item" style="margin-top: 14px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 14px;">
            <button class="btn-delete-action" on:click={handleDelete}>
              <Trash2 size={13} />
              <span>Excluir este Conceito</span>
            </button>
          </div>
        {/if}

      </div>

      <!-- Node Identification -->
      <div class="info-card">
        <div class="card-icon" style="color: {selectedNode.color}">
          <Info size={14} />
        </div>
        <div class="card-body">
          <span class="card-label">Identificador do Conceito</span>
          <code class="card-val">{selectedNode.id}</code>
        </div>
      </div>

    </div>
  </div>
{/if}

<style>
  .detail-panel {
    position: absolute;
    top: 20px;
    right: 20px;
    bottom: 20px;
    width: 350px;
    background: rgba(14, 11, 28, 0.88);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    z-index: 20;
    box-shadow: -10px 0 30px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    color: #e5e7eb;
    transition: background 0.4s ease, border-color 0.4s ease;
  }

  .detail-panel:not(.dark) {
    background: rgba(255, 255, 255, 0.96);
    border-color: rgba(0, 0, 0, 0.08);
    color: #1f2937;
    box-shadow: -10px 0 30px rgba(0, 0, 0, 0.08);
  }

  .panel-header {
    padding: 16px 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .detail-panel:not(.dark) .panel-header {
    border-bottom-color: rgba(0, 0, 0, 0.08);
  }

  .title-container {
    display: flex;
    align-items: center;
    gap: 10px;
    overflow: visible;
  }

  .node-indicator {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .node-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    max-width: 240px;
  }

  .close-btn {
    background: transparent;
    border: none;
    color: #9ca3af;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    border-radius: 50%;
    transition: background 0.2s, color 0.2s;
  }

  .close-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #f3f4f6;
  }

  .detail-panel:not(.dark) .close-btn:hover {
    background: rgba(0, 0, 0, 0.05);
    color: #111827;
  }

  .panel-content {
    padding: 18px;
    flex-grow: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 22px;
  }

  /* Breadcrumbs */
  .breadcrumbs-container {
    background: rgba(255, 255, 255, 0.02);
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.03);
    margin-bottom: -4px;
  }

  .detail-panel:not(.dark) .breadcrumbs-container {
    background: rgba(0, 0, 0, 0.02);
    border-color: rgba(0, 0, 0, 0.03);
  }

  .breadcrumbs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    font-size: 11px;
  }

  :global(.separator) {
    color: #6b7280;
  }

  .breadcrumb-item {
    background: transparent;
    border: none;
    padding: 2px 4px;
    color: #9ca3af;
    cursor: pointer;
    font-weight: 500;
    border-radius: 4px;
    transition: all 0.2s;
  }

  .breadcrumb-item:hover {
    color: #8b5cf6;
    background: rgba(139, 92, 246, 0.08);
  }

  .detail-panel:not(.dark) .breadcrumb-item:hover {
    color: #4f46e5;
    background: rgba(79, 70, 229, 0.08);
  }

  .breadcrumb-item.active {
    color: var(--text-primary);
    font-weight: 700;
    pointer-events: none;
  }

  /* Info ID card */
  .info-card {
    display: flex;
    align-items: center;
    gap: 12px;
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.04);
    border-radius: 8px;
    padding: 8px 12px;
    margin-top: 4px;
  }

  .detail-panel:not(.dark) .info-card {
    background: rgba(0, 0, 0, 0.01);
    border-color: rgba(0, 0, 0, 0.04);
  }

  .card-icon {
    display: flex;
    align-items: center;
  }

  .card-body {
    display: flex;
    flex-direction: column;
  }

  .card-label {
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: #6b7280;
  }

  .card-val {
    font-family: var(--mono-font);
    font-size: 11px;
    color: #9ca3af;
  }

  /* Description Box */
  .details-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .details-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .details-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .details-header h4 {
    margin: 0;
    font-size: 12.5px;
    font-weight: 700;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .detail-panel:not(.dark) .details-header h4 {
    color: #4b5563;
  }

  .edit-btn {
    background: transparent;
    border: none;
    color: #8b5cf6;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 3px 6px;
    border-radius: 4px;
    transition: background 0.2s;
  }

  .detail-panel:not(.dark) .edit-btn {
    color: #4f46e5;
  }

  .edit-btn:hover {
    background: rgba(139, 92, 246, 0.08);
  }

  .details-text-box {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.04);
    border-radius: 10px;
    padding: 12px 14px;
    line-height: 1.5;
  }

  .detail-panel:not(.dark) .details-text-box {
    background: #f8fafc;
    border-color: rgba(0, 0, 0, 0.04);
  }

  .details-text {
    margin: 0;
    font-size: 13.5px;
    color: #d1d5db;
    white-space: pre-wrap;
  }

  .detail-panel:not(.dark) .details-text {
    color: #334155;
  }

  .details-text.empty {
    color: #6b7280;
    font-style: italic;
    font-size: 12.5px;
  }

  /* Edit Mode */
  .edit-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .textarea-wrapper {
    position: relative;
    width: 100%;
  }

  .edit-container textarea {
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    color: white;
    padding: 12px;
    padding-right: 44px; /* Space for Voice mic button */
    font-size: 13px;
    line-height: 1.5;
    outline: none;
    resize: none;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    transition: border-color 0.2s;
  }

  .detail-panel:not(.dark) .edit-container textarea {
    background: #ffffff;
    border-color: rgba(0, 0, 0, 0.12);
    color: #1f2937;
  }

  .edit-container textarea:focus {
    border-color: #8b5cf6;
  }

  /* Mic Dictate Button */
  .mic-dictate-btn {
    position: absolute;
    right: 12px;
    bottom: 12px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.05);
    color: #9ca3af;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    z-index: 5;
  }

  .detail-panel:not(.dark) .mic-dictate-btn {
    background: rgba(0, 0, 0, 0.03);
    border-color: rgba(0, 0, 0, 0.05);
    color: #4b5563;
  }

  .mic-dictate-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #f3f4f6;
  }

  .detail-panel:not(.dark) .mic-dictate-btn:hover {
    background: rgba(0, 0, 0, 0.07);
    color: #1f2937;
  }

  .mic-dictate-btn.listening {
    background: #ef4444;
    border-color: #ef4444;
    color: white;
    box-shadow: 0 0 12px rgba(239, 68, 68, 0.5);
  }

  .pulse-ring {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 2px solid #ef4444;
    animation: pulseRing 1.4s infinite;
    box-sizing: border-box;
  }

  @keyframes pulseRing {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    100% {
      transform: scale(1.6);
      opacity: 0;
    }
  }

  .edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .btn-primary, .btn-secondary {
    border: none;
    border-radius: 8px;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    color: white;
    transition: opacity 0.2s;
  }

  .btn-primary:hover, .btn-secondary:hover {
    opacity: 0.9;
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.06);
    color: #9ca3af;
  }

  .detail-panel:not(.dark) .btn-secondary {
    background: rgba(0, 0, 0, 0.04);
    color: #4b5563;
  }

  /* Related Nodes Connections */
  .related-section {
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    padding-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .detail-panel:not(.dark) .related-section {
    border-top-color: rgba(0, 0, 0, 0.05);
  }

  .sub-section-title {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }

  .related-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .group-label {
    font-size: 11px;
    color: #6b7280;
    font-weight: 500;
  }

  .no-related {
    font-size: 11.5px;
    color: #6b7280;
    font-style: italic;
  }

  .related-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid;
    padding: 6px 12px;
    border-radius: 9999px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
    max-width: fit-content;
  }

  .tag-indicator {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  .tag-text {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .related-tag:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    filter: brightness(1.1);
  }

  .tags-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  /* Actions section */
  .actions-section {
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    padding-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .detail-panel:not(.dark) .actions-section {
    border-top-color: rgba(0, 0, 0, 0.05);
  }

  .action-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .action-label {
    font-size: 11.5px;
    font-weight: 600;
    color: #6b7280;
  }

  .colors-presets-row {
    display: flex;
    gap: 8px;
    padding: 2px 0;
  }

  .color-dot-btn {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid transparent;
    cursor: pointer;
    position: relative;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .color-dot-btn:hover {
    transform: scale(1.2);
  }

  .color-dot-btn.active {
    border-color: #ffffff;
    box-shadow: 0 0 8px rgba(255,255,255,0.4);
  }

  .detail-panel:not(.dark) .color-dot-btn.active {
    border-color: #1f2937;
  }

  .dot-check {
    font-size: 9px;
    color: white;
    font-weight: bold;
    text-shadow: 0 1px 2px rgba(0,0,0,0.8);
  }

  .btn-action-outline {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px dashed rgba(255,255,255,0.15);
    background: rgba(255, 255, 255, 0.01);
    color: #9ca3af;
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.2s;
  }

  .detail-panel:not(.dark) .btn-action-outline {
    border-color: rgba(0, 0, 0, 0.15);
    background: rgba(0, 0, 0, 0.01);
    color: #4b5563;
  }

  .btn-action-outline:hover {
    border-color: #8b5cf6;
    color: #8b5cf6;
    background: rgba(139, 92, 246, 0.05);
  }

  /* Inline add subconcept form */
  .inline-add-form {
    border: 1px solid rgba(255,255,255,0.06);
    background: rgba(255, 255, 255, 0.01);
    border-radius: 10px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .detail-panel:not(.dark) .inline-add-form {
    border-color: rgba(0,0,0,0.08);
    background: rgba(0,0,0,0.01);
  }

  .form-title {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 10.5px;
    color: #6b7280;
    font-weight: 600;
  }

  .form-input, .form-textarea {
    background: rgba(0,0,0,0.2);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 6px;
    padding: 6px 10px;
    color: white;
    font-size: 12px;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
  }

  .detail-panel:not(.dark) .form-input, 
  .detail-panel:not(.dark) .form-textarea {
    background: white;
    border-color: rgba(0,0,0,0.12);
    color: #1f2937;
  }

  .form-input:focus, .form-textarea:focus {
    border-color: #8b5cf6;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
  }

  .btn-form-cancel, .btn-form-submit {
    border: none;
    padding: 5px 10px;
    font-size: 11px;
    font-weight: 600;
    border-radius: 4px;
    cursor: pointer;
  }

  .btn-form-cancel {
    background: transparent;
    color: #9ca3af;
  }

  .btn-form-submit {
    color: white;
  }

  /* Delete concept action button */
  .btn-delete-action {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: rgba(239, 68, 68, 0.08);
    border: 1px solid rgba(239, 68, 68, 0.2);
    color: #f87171;
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.2s;
  }

  .btn-delete-action:hover {
    background: #ef4444;
    border-color: #ef4444;
    color: white;
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
  }
</style>
