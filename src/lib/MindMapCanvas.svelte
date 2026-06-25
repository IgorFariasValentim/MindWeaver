<script>
  import { onMount, onDestroy } from "svelte";
  import * as d3 from "d3";
  import { 
    ZoomIn, 
    ZoomOut, 
    Maximize, 
    Play, 
    Pause, 
    Download, 
    Search,
    ChevronRight,
    Sparkles,
    Eye,
    EyeOff
  } from "lucide-svelte";

  export let tree;
  export let onSelectNode;
  export let isDarkMode = true;

  let svgEl;
  let containerEl;
  let simulation;
  let zoomBehavior;
  let currentTransform = d3.zoomIdentity;
  let width = 800;
  let height = 600;

  // Reactivity states
  let simNodes = [];
  let simLinks = [];
  export let selectedNodeId = "root";
  let isPhysicsEnabled = true;
  let isFlowAnimated = true;
  let searchQuery = "";
  let highlightedNodeIds = new Set();

  // Resize listener
  const resizeObserver = new ResizeObserver(entries => {
    for (let entry of entries) {
      width = entry.contentRect.width || 800;
      height = entry.contentRect.height || 600;
      if (simulation) {
        simulation.force("center", d3.forceCenter(width / 2, height / 2));
        simulation.alpha(0.3).restart();
      }
    }
  });

  // Flatten the tree for D3 forces, preserving previous node positions
  function flattenTree(node, parent = null, nodesList = [], linksList = [], depth = 0) {
    const nodeWidth = Math.max(130, node.label.length * 8 + 32);
    const nodeHeight = 44;
    
    const nodeItem = {
      id: node.id,
      label: node.label,
      details: node.details || "",
      color: node.color || "#8b5cf6",
      depth,
      width: nodeWidth,
      height: nodeHeight,
      collapsed: !!node.collapsed,
      hasChildren: node.children && node.children.length > 0,
      // Default to center if new node, or D3 will fill it
      x: node.x ?? (parent ? parent.x + (Math.random() - 0.5) * 50 : width / 2),
      y: node.y ?? (parent ? parent.y + (Math.random() - 0.5) * 50 : height / 2),
      vx: node.vx ?? 0,
      vy: node.vy ?? 0,
      fx: node.fx ?? null,
      fy: node.fy ?? null
    };

    // If node was in the previous simulation run, copy its coordinates
    const prevNode = simNodes.find(n => n.id === node.id);
    if (prevNode) {
      nodeItem.x = prevNode.x;
      nodeItem.y = prevNode.y;
      nodeItem.vx = prevNode.vx;
      nodeItem.vy = prevNode.vy;
      nodeItem.fx = prevNode.fx;
      nodeItem.fy = prevNode.fy;
    }

    nodesList.push(nodeItem);

    if (parent) {
      linksList.push({
        id: `${parent.id}-${node.id}`,
        source: parent.id,
        target: node.id,
        color: node.color || "#8b5cf6"
      });
    }

    if (node.children && !node.collapsed) {
      node.children.forEach(child => {
        flattenTree(child, nodeItem, nodesList, linksList, depth + 1);
      });
    }

    return { nodes: nodesList, links: linksList };
  }

  // Update logic when the tree prop changes or collapse state shifts
  function updateMapData() {
    if (!tree) return;
    const { nodes, links } = flattenTree(tree);
    simNodes = nodes;
    simLinks = links;

    // Apply simulation
    if (simulation) {
      simulation.nodes(simNodes);
      simulation.force("link").links(simLinks);
      
      // Keep nodes closer or further depending on physics settings
      simulation.alpha(0.5).restart();
    }
  }

  // React to search term changes
  $: {
    highlightedNodeIds.clear();
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      simNodes.forEach(node => {
        if (
          node.label.toLowerCase().includes(query) ||
          node.details.toLowerCase().includes(query)
        ) {
          highlightedNodeIds.add(node.id);
        }
      });
    }
    // Trigger reactivity
    highlightedNodeIds = highlightedNodeIds;
  }

  // Watch tree change
  $: if (tree) {
    updateMapData();
  }

  onMount(() => {
    if (containerEl) {
      resizeObserver.observe(containerEl);
      width = containerEl.clientWidth || 800;
      height = containerEl.clientHeight || 600;
    }

    // Initialize D3 forces
    simulation = d3.forceSimulation(simNodes)
      .force("link", d3.forceLink(simLinks).id(d => d.id).distance(d => {
        // Shorter links for root, longer for subnodes
        const sourceNode = simNodes.find(n => n.id === d.source || n.id === d.source.id);
        const depth = sourceNode ? sourceNode.depth : 0;
        return 130 - depth * 20;
      }))
      .force("charge", d3.forceManyBody().strength(-380))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(d => Math.max(d.width, d.height) / 2 + 25))
      .on("tick", () => {
        // Trigger Svelte reactivity for x and y coordinates
        simNodes = [...simNodes];
        simLinks = [...simLinks];
      });

    updateMapData();

    // Initialize D3 Zoom and Pan
    zoomBehavior = d3.zoom()
      .scaleExtent([0.15, 3])
      .on("zoom", (event) => {
        currentTransform = event.transform;
      });

    d3.select(svgEl)
      .call(zoomBehavior)
      .call(zoomBehavior.transform, d3.zoomIdentity.translate(0, 0).scale(1));
  });

  onDestroy(() => {
    if (simulation) simulation.stop();
    resizeObserver.disconnect();
  });

  // Action helper for dragging nodes
  function dragAction(element, nodeId) {
    const dragBehavior = d3.drag()
      .on("start", (event) => {
        if (!event.active && isPhysicsEnabled) {
          simulation.alphaTarget(0.2).restart();
        }
        const node = simNodes.find(n => n.id === nodeId);
        if (node) {
          node.fx = node.x;
          node.fy = node.y;
        }
      })
      .on("drag", (event) => {
        const node = simNodes.find(n => n.id === nodeId);
        if (node) {
          node.fx = event.x;
          node.fy = event.y;
        }
      })
      .on("end", (event) => {
        if (!event.active) {
          simulation.alphaTarget(0);
        }
        const node = simNodes.find(n => n.id === nodeId);
        if (node) {
          if (isPhysicsEnabled) {
            node.fx = null;
            node.fy = null;
          } else {
            node.fx = event.x;
            node.fy = event.y;
          }
        }
      });

    d3.select(element).call(dragBehavior);

    return {
      destroy() {
        // Cleanup drag listeners
      }
    };
  }

  // Toggle node collapse recursively in the original tree prop
  function toggleCollapse(nodeId, e) {
    if (e) e.stopPropagation();
    
    function recurse(node) {
      if (node.id === nodeId) {
        node.collapsed = !node.collapsed;
        return true;
      }
      if (node.children) {
        for (const child of node.children) {
          if (recurse(child)) return true;
        }
      }
      return false;
    }

    recurse(tree);
    tree = { ...tree }; // trigger reactivity in App
    updateMapData();
  }

  // Select node details
  function handleSelectNode(node) {
    selectedNodeId = node.id;
    onSelectNode(node);
  }

  // Zoom controls
  function handleZoomIn() {
    d3.select(svgEl).transition().duration(300).call(zoomBehavior.scaleBy, 1.35);
  }

  function handleZoomOut() {
    d3.select(svgEl).transition().duration(300).call(zoomBehavior.scaleBy, 0.75);
  }

  function handleResetZoom() {
    d3.select(svgEl).transition().duration(400).call(zoomBehavior.transform, d3.zoomIdentity);
  }

  // Toggle Physics Engine
  function togglePhysics() {
    isPhysicsEnabled = !isPhysicsEnabled;
    if (isPhysicsEnabled) {
      simulation.alpha(0.3).restart();
      simNodes.forEach(node => {
        node.fx = null;
        node.fy = null;
      });
    } else {
      simulation.stop();
      simNodes.forEach(node => {
        node.fx = node.x;
        node.fy = node.y;
      });
    }
  }

  // Export to PNG with perfect auto-cropping based on bounding box
  function exportToPNG() {
    if (!svgEl || simNodes.length === 0) return;

    const clonedSvg = svgEl.cloneNode(true);
    
    // Find boundaries of nodes
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    simNodes.forEach(node => {
      if (node.x < minX) minX = node.x;
      if (node.x > maxX) maxX = node.x;
      if (node.y < minY) minY = node.y;
      if (node.y > maxY) maxY = node.y;
    });

    const padding = 120;
    const widthVal = (maxX - minX) + padding * 2;
    const heightVal = (maxY - minY) + padding * 2;

    clonedSvg.setAttribute("width", widthVal);
    clonedSvg.setAttribute("height", heightVal);
    clonedSvg.setAttribute("viewBox", `${minX - padding} ${minY - padding} ${widthVal} ${heightVal}`);

    // Remove interactive overlays in the export image
    const overlays = clonedSvg.querySelectorAll(".controls-overlay, .search-container");
    overlays.forEach(el => el.remove());

    // Style cleanup
    clonedSvg.style.background = isDarkMode 
      ? "radial-gradient(circle at center, #0b0914 0%, #05040a 100%)" 
      : "#f8fafc";
    
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clonedSvg);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const URLObj = window.URL || window.webkitURL || window;
    const blobURL = URLObj.createObjectURL(svgBlob);

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = widthVal * 2; // Exporting in 2x scale for premium high-resolution sharpness!
      canvas.height = heightVal * 2;
      
      const context = canvas.getContext("2d");
      context.scale(2, 2);
      
      // Draw background color
      const gradient = context.createRadialGradient(
        widthVal / 2, heightVal / 2, 50,
        widthVal / 2, heightVal / 2, Math.max(widthVal, heightVal)
      );
      if (isDarkMode) {
        gradient.addColorStop(0, "#0b0914");
        gradient.addColorStop(1, "#05040a");
      } else {
        gradient.addColorStop(0, "#f8fafc");
        gradient.addColorStop(1, "#f1f5f9");
      }
      context.fillStyle = gradient;
      context.fillRect(0, 0, widthVal, heightVal);

      // Draw SVG onto canvas
      context.drawImage(image, 0, 0);
      const pngURL = canvas.toDataURL("image/png");

      const downloadLink = document.createElement("a");
      downloadLink.href = pngURL;
      downloadLink.download = `${tree.label.toLowerCase().replace(/\s+/g, "_")}_mapamental.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URLObj.revokeObjectURL(blobURL);
    };
    image.src = blobURL;
  }
</script>

<div class="canvas-container" bind:this={containerEl}>
  <!-- Search Overlay -->
  <div class="search-container">
    <Search class="search-icon" size={16} />
    <input 
      type="text" 
      placeholder="Pesquisar conceito no mapa..." 
      bind:value={searchQuery}
      aria-label="Pesquisar nós"
    />
    {#if searchQuery}
      <button class="clear-search" on:click={() => searchQuery = ""}>×</button>
    {/if}
  </div>

  <!-- SVG Visual Area -->
  <svg 
    bind:this={svgEl} 
    width="100%" 
    height="100%"
    class:dark={isDarkMode}
  >
    <defs>
      <!-- Gradient for connection flows -->
      <linearGradient id="link-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.6" />
      </linearGradient>
      
      <!-- Premium Drop Shadow for Glowing Nodes -->
      <filter id="node-glow" x="-20%" y="-20%" width="145%" height="145%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComponentTransfer in="blur" result="glow">
          <feFuncA type="linear" slope="0.45" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <!-- Connection arrowheads -->
      <marker
        id="arrow"
        viewBox="0 0 10 10"
        refX="18"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b7280" opacity="0.5" />
      </marker>
    </defs>

    <!-- Grid lines background -->
    <rect 
      width="100%" 
      height="100%" 
      fill={isDarkMode ? "url(#dark-grid)" : "url(#light-grid)"} 
    />
    
    <!-- Grid Definitions -->
    <defs>
      <pattern id="dark-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(139, 92, 246, 0.03)" stroke-width="1" />
      </pattern>
      <pattern id="light-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(59, 130, 246, 0.05)" stroke-width="1" />
      </pattern>
    </defs>

    <!-- Zoomable/Pannable content container -->
    <g transform="translate({currentTransform.x}, {currentTransform.y}) scale({currentTransform.k})">
      
      <!-- Render connecting lines (Links) -->
      <g class="links-group">
        {#each simLinks as link (link.id)}
          {#if link.source && link.target && typeof link.source === 'object' && typeof link.target === 'object'}
            <!-- Curved Bezier links -->
            <path
              class="link-path"
              d="M {link.source.x} {link.source.y} C {(link.source.x + link.target.x) / 2} {link.source.y}, {(link.source.x + link.target.x) / 2} {link.target.y}, {link.target.x} {link.target.y}"
              stroke={link.color}
              stroke-width={link.source.depth === 0 ? "3" : "2"}
              fill="none"
              class:flow-animated={isFlowAnimated}
              opacity={searchQuery ? (highlightedNodeIds.has(link.source.id) && highlightedNodeIds.has(link.target.id) ? 1.0 : 0.15) : 0.6}
            />
          {/if}
        {/each}
      </g>

      <!-- Render nodes -->
      <g class="nodes-group">
        {#each simNodes as node (node.id)}
          <g
            class="node-element"
            class:selected={selectedNodeId === node.id}
            class:faded={searchQuery && !highlightedNodeIds.has(node.id)}
            class:highlighted={searchQuery && highlightedNodeIds.has(node.id)}
            transform="translate({node.x || 0}, {node.y || 0})"
            use:dragAction={node.id}
            on:click={() => handleSelectNode(node)}
            role="button"
            tabindex="0"
            on:keydown={(e) => e.key === 'Enter' && handleSelectNode(node)}
          >
            <!-- Outer glass card rect -->
            <rect
              x={-node.width / 2}
              y={-node.height / 2}
              width={node.width}
              height={node.height}
              rx={node.depth === 0 ? "14" : "10"}
              ry={node.depth === 0 ? "14" : "10"}
              fill={isDarkMode 
                ? (selectedNodeId === node.id ? "rgba(139, 92, 246, 0.2)" : "rgba(17, 12, 36, 0.85)") 
                : (selectedNodeId === node.id ? "rgba(219, 234, 254, 0.9)" : "rgba(255, 255, 255, 0.95)")}
              stroke={selectedNodeId === node.id ? "#8b5cf6" : node.color}
              stroke-width={selectedNodeId === node.id ? (node.depth === 0 ? 3.5 : 2.5) : (node.depth === 0 ? 2.5 : 1.5)}
              filter={isDarkMode && selectedNodeId === node.id ? "url(#node-glow)" : ""}
              class="node-card"
            />

            <!-- Top Indicator Bar -->
            <line 
              x1={-node.width / 2 + 10} 
              y1={-node.height / 2 + 3} 
              x2={node.width / 2 - 10} 
              y2={-node.height / 2 + 3}
              stroke={node.color}
              stroke-width="2.5"
              stroke-linecap="round"
              opacity="0.8"
            />

            <!-- Label -->
            <text
              text-anchor="middle"
              dominant-baseline="middle"
              y="1"
              fill={isDarkMode 
                ? (selectedNodeId === node.id ? "#f3f4f6" : "#e5e7eb") 
                : (selectedNodeId === node.id ? "#1e3a8a" : "#1f2937")}
              font-weight={node.depth === 0 ? "700" : "500"}
              font-size={node.depth === 0 ? "15" : "13"}
              pointer-events="none"
              class="node-text"
            >
              {node.label}
            </text>

            <!-- Expand / Collapse control bubble -->
            {#if node.hasChildren}
              <!-- svelte-ignore a11y-click-events-have-key-events -->
              <g 
                class="collapse-trigger"
                transform="translate({node.width / 2}, 0)"
                on:click|stopPropagation={(e) => toggleCollapse(node.id, e)}
                role="button"
                tabindex="0"
              >
                <circle 
                  r="9" 
                  fill={node.color} 
                  stroke={isDarkMode ? "#09090b" : "#ffffff"} 
                  stroke-width="2" 
                />
                <text
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill="#ffffff"
                  font-size="12"
                  font-weight="bold"
                  pointer-events="none"
                  y="-0.5"
                >
                  {node.collapsed ? "+" : "-"}
                </text>
              </g>
            {/if}
          </g>
        {/each}
      </g>
      
    </g>
  </svg>

  <!-- Controls overlay on bottom right -->
  <div class="controls-overlay">
    <div class="control-group">
      <button on:click={handleZoomIn} title="Aumentar Zoom">
        <ZoomIn size={16} />
      </button>
      <button on:click={handleZoomOut} title="Diminuir Zoom">
        <ZoomOut size={16} />
      </button>
      <button on:click={handleResetZoom} title="Centralizar Visualização">
        <Maximize size={16} />
      </button>
    </div>

    <div class="control-group">
      <button 
        on:click={togglePhysics} 
        class:active={isPhysicsEnabled} 
        title={isPhysicsEnabled ? "Pausar Simulação Física" : "Retomar Física"}
      >
        {#if isPhysicsEnabled}
          <Pause size={16} />
        {:else}
          <Play size={16} />
        {/if}
      </button>
      
      <button 
        on:click={() => isFlowAnimated = !isFlowAnimated} 
        class:active={isFlowAnimated}
        title={isFlowAnimated ? "Desativar Fluxo Visual" : "Ativar Fluxo Visual"}
      >
        {#if isFlowAnimated}
          <Eye size={16} />
        {:else}
          <EyeOff size={16} />
        {/if}
      </button>
    </div>

    <button class="btn-export" on:click={exportToPNG} title="Exportar como imagem (PNG)">
      <Download size={16} />
      <span>Exportar</span>
    </button>
  </div>
</div>

<style>
  .canvas-container {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: radial-gradient(circle at center, #0b0914 0%, #05040a 100%);
    transition: background 0.4s ease;
  }

  svg.dark {
    background: transparent;
  }

  svg:not(.dark) {
    background: #f8fafc;
  }

  /* Node transition rules */
  .node-element {
    cursor: grab;
    transition: opacity 0.3s ease, filter 0.3s ease;
    outline: none;
  }

  .node-element:active {
    cursor: grabbing;
  }

  .node-card {
    transition: fill 0.3s ease, stroke-width 0.2s ease, stroke 0.3s ease;
  }

  .node-text {
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    user-select: none;
    pointer-events: none;
  }

  .collapse-trigger {
    cursor: pointer;
    transition: transform 0.2s ease;
  }

  .collapse-trigger:hover {
    transform: translate(calc(50%), 0) scale(1.18);
  }

  /* Connection styles */
  .link-path {
    transition: stroke-dashoffset 0.1s linear, opacity 0.3s ease;
  }

  .link-path.flow-animated {
    stroke-dasharray: 6 5;
    animation: flowDash 25s linear infinite;
  }

  @keyframes flowDash {
    to {
      stroke-dashoffset: -1000;
    }
  }

  /* Selection and Highlighting styling */
  .node-element.faded {
    opacity: 0.18;
    filter: blur(1.5px);
    pointer-events: none;
  }

  .node-element.highlighted {
    opacity: 1;
    filter: drop-shadow(0 0 12px rgba(139, 92, 246, 0.45));
  }

  .node-element.selected .node-card {
    box-shadow: 0 10px 25px -5px rgba(139, 92, 246, 0.3);
  }

  /* Search styling overlay */
  .search-container {
    position: absolute;
    top: 20px;
    left: 20px;
    display: flex;
    align-items: center;
    background: rgba(15, 11, 35, 0.7);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 9999px;
    padding: 8px 16px;
    width: 280px;
    z-index: 10;
    box-shadow: 0 10px 25px -10px rgba(0, 0, 0, 0.5);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  :global(.canvas-container:not(:has(svg.dark))) .search-container {
    background: rgba(255, 255, 255, 0.9);
    border-color: rgba(0, 0, 0, 0.08);
    box-shadow: 0 10px 25px -10px rgba(0, 0, 0, 0.1);
  }

  .search-container:focus-within {
    width: 320px;
    border-color: rgba(139, 92, 246, 0.5);
    box-shadow: 0 0 15px rgba(139, 92, 246, 0.25);
  }

  :global(.search-icon) {
    color: #9ca3af;
    margin-right: 8px;
    flex-shrink: 0;
  }

  .search-container input {
    background: transparent;
    border: none;
    outline: none;
    color: #e5e7eb;
    font-size: 13px;
    width: 100%;
    font-family: inherit;
  }

  :global(.canvas-container:not(:has(svg.dark))) .search-container input {
    color: #1f2937;
  }

  .clear-search {
    background: transparent;
    border: none;
    color: #9ca3af;
    font-size: 16px;
    cursor: pointer;
    padding: 0 4px;
    font-weight: bold;
  }

  .clear-search:hover {
    color: #f3f4f6;
  }

  /* Control buttons overlay */
  .controls-overlay {
    position: absolute;
    bottom: 24px;
    right: 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    z-index: 10;
  }

  .control-group {
    display: flex;
    background: rgba(15, 11, 35, 0.7);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
  }

  :global(.canvas-container:not(:has(svg.dark))) .control-group {
    background: rgba(255, 255, 255, 0.9);
    border-color: rgba(0, 0, 0, 0.08);
    box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.05);
  }

  .control-group button {
    background: transparent;
    border: none;
    color: #9ca3af;
    padding: 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .control-group button:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #e5e7eb;
  }

  :global(.canvas-container:not(:has(svg.dark))) .control-group button:hover {
    background: rgba(0, 0, 0, 0.04);
    color: #1f2937;
  }

  .control-group button.active {
    color: #8b5cf6;
  }

  .btn-export {
    display: flex;
    align-items: center;
    gap: 8px;
    background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
    border: none;
    border-radius: 10px;
    color: white;
    padding: 10px 16px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 8px 24px -6px rgba(139, 92, 246, 0.5);
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .btn-export:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 30px -4px rgba(139, 92, 246, 0.6);
  }

  .btn-export:active {
    transform: translateY(0);
  }
</style>
