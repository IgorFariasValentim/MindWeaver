<script>
  import { X, Save, Edit3, MessageSquare, Info } from "lucide-svelte";
  import { fly } from "svelte/transition";

  export let selectedNode;
  export let onClose;
  export let onSaveDetails;
  export let isDarkMode = true;

  let isEditing = false;
  let editableDetails = "";

  // Watch selectedNode changes to reset editing state and update details
  $: if (selectedNode) {
    editableDetails = selectedNode.details || "";
    isEditing = false;
  }

  function handleSave() {
    onSaveDetails(selectedNode.id, editableDetails);
    isEditing = false;
  }

  function handleClose() {
    isEditing = false;
    onClose();
  }
</script>

{#if selectedNode}
  <div 
    class="detail-panel"
    class:dark={isDarkMode}
    transition:fly={{ x: 300, duration: 400, opacity: 0 }}
  >
    <div class="panel-header">
      <div class="title-container">
        <div class="node-indicator" style="background-color: {selectedNode.color}"></div>
        <h3 class="node-title">{selectedNode.label}</h3>
      </div>
      <button class="close-btn" on:click={handleClose} aria-label="Fechar painel">
        <X size={18} />
      </button>
    </div>

    <div class="panel-content">
      <div class="info-card">
        <div class="card-icon" style="color: {selectedNode.color}">
          <Info size={16} />
        </div>
        <div class="card-body">
          <span class="card-label">Identificador do Nó</span>
          <code class="card-val">{selectedNode.id}</code>
        </div>
      </div>

      <div class="details-section">
        <div class="details-header">
          <div class="details-title-row">
            <MessageSquare size={16} style="color: {selectedNode.color}" />
            <h4>Significado / Explicação</h4>
          </div>
          {#if !isEditing}
            <button class="edit-btn" on:click={() => isEditing = true} title="Editar detalhes">
              <Edit3 size={14} />
              <span>Editar</span>
            </button>
          {/if}
        </div>

        {#if isEditing}
          <div class="edit-container">
            <textarea
              bind:value={editableDetails}
              placeholder="Digite a explicação deste conceito aqui..."
              rows={6}
              aria-label="Editar detalhes do nó"
            ></textarea>
            <div class="edit-actions">
              <button class="btn-secondary" on:click={() => isEditing = false}>
                Cancelar
              </button>
              <button class="btn-primary" on:click={handleSave} style="background-color: {selectedNode.color}">
                <Save size={14} />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        {:else}
          <div class="details-text-box">
            {#if selectedNode.details}
              <p class="details-text">{selectedNode.details}</p>
            {:else}
              <p class="details-text empty">Nenhum detalhe disponível para este conceito. Clique em "Editar" para adicionar uma descrição.</p>
            {/if}
          </div>
        {/if}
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
    width: 340px;
    background: rgba(15, 11, 35, 0.85);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    z-index: 20;
    box-shadow: -10px 0 30px rgba(0, 0, 0, 0.4);
    overflow: hidden;
    color: #e5e7eb;
    transition: background 0.4s ease, border-color 0.4s ease;
  }

  .detail-panel:not(.dark) {
    background: rgba(255, 255, 255, 0.95);
    border-color: rgba(0, 0, 0, 0.08);
    color: #1f2937;
    box-shadow: -10px 0 30px rgba(0, 0, 0, 0.05);
  }

  .panel-header {
    padding: 18px;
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
    overflow: hidden;
  }

  .node-indicator {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: 0 0 8px currentColor;
  }

  .node-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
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
    gap: 20px;
  }

  .info-card {
    display: flex;
    align-items: center;
    gap: 12px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 10px;
    padding: 10px 14px;
  }

  .detail-panel:not(.dark) .info-card {
    background: rgba(0, 0, 0, 0.02);
    border-color: rgba(0, 0, 0, 0.05);
  }

  .card-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .card-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #9ca3af;
  }

  .card-val {
    font-family: monospace;
    font-size: 12px;
    color: #8b5cf6;
  }

  .details-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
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
    font-size: 13px;
    font-weight: 600;
    color: #9ca3af;
  }

  .detail-panel:not(.dark) .details-header h4 {
    color: #4b5563;
  }

  .edit-btn {
    background: transparent;
    border: none;
    color: #8b5cf6;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 4px;
    transition: background 0.2s;
  }

  .edit-btn:hover {
    background: rgba(139, 92, 246, 0.08);
  }

  .details-text-box {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.04);
    border-radius: 8px;
    padding: 14px;
    line-height: 1.5;
  }

  .detail-panel:not(.dark) .details-text-box {
    background: #f8fafc;
    border-color: rgba(0, 0, 0, 0.04);
  }

  .details-text {
    margin: 0;
    font-size: 13px;
    color: #d1d5db;
    white-space: pre-wrap;
  }

  .detail-panel:not(.dark) .details-text {
    color: #374151;
  }

  .details-text.empty {
    color: #9ca3af;
    font-style: italic;
  }

  /* Edit Mode styling */
  .edit-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .edit-container textarea {
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    color: white;
    padding: 10px;
    font-size: 13px;
    line-height: 1.5;
    outline: none;
    resize: none;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
  }

  .detail-panel:not(.dark) .edit-container textarea {
    background: #ffffff;
    border-color: rgba(0, 0, 0, 0.15);
    color: #1f2937;
  }

  .edit-container textarea:focus {
    border-color: #8b5cf6;
  }

  .edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .btn-primary, .btn-secondary {
    border: none;
    border-radius: 6px;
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
    background: rgba(255, 255, 255, 0.08);
    color: #d1d5db;
  }

  .detail-panel:not(.dark) .btn-secondary {
    background: rgba(0, 0, 0, 0.05);
    color: #4b5563;
  }
</style>
