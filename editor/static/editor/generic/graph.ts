// hack to get typing but avoid the 'require' on compilation: https://stackoverflow.com/questions/48305957/typescript-and-d3
// we import d3 in the HTML
import * as _d3 from "d3";

declare global {
  const d3: typeof _d3;
}

import { Edge, GraphInput, Node, NodeElement } from "./types";

const width = 640;
const height = 400;

function zoom() {
    function handleZoom(e) {
        d3.selectAll('svg g')
            .attr('transform', e.transform)
    }

    return d3.zoom()
        .on('zoom', handleZoom)
}

function drag(update: () => void) {    
    function dragged(event) {
        event.subject.x = event.x;
        event.subject.y = event.y;
        update();
    }

    function dragended(event) {
        event.subject.x = event.x;
        event.subject.y = event.y;
        update();
    }

    return d3.drag()
        .on("drag", dragged)
        .on("end", dragended);
}

function createSvg() {
    // Create the SVG container, a layer for the links and a layer for the nodes.
    const svg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [-width / 2, -height / 2, width, height])
        .attr("style", "max-width: 100%; height: auto; font: 10px sans-serif; user-select: none; border: 1px solid red")
        // @ts-ignore
        .call(zoom())

    // arrowhead definition https://observablehq.com/@harrylove/draw-an-arrowhead-marker-connected-to-a-line-in-d3
    svg.append("defs").append("marker")
        .attr("id", "arrow-marker")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 38)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", 'M0,-5L10,0L0,5')
    
    return svg
}

function createLayers(svg) {
    const gLink = svg.append("g")
        .attr("fill", "none")
        .attr("stroke", "#555")
        .attr("stroke-opacity", 0.4)
        .attr("stroke-width", 1.5)
  
    const gNode = svg.append("g")
        .attr("cursor", "pointer")
        .attr("pointer-events", "all")

    const gLabel = svg.append("g")
        .attr("class", "labels")
    
    return [gLink, gNode, gLabel]
}

function updateLinks(gLink, edges: Edge[], nodesMap: { [nodeId: string]: Node }) {
    const link = gLink
        .attr("stroke", "#aaa")
        .selectAll("line")
        .data(edges)
        .join("line")

    link
        .attr("x1", d => nodesMap[d.from_node_id].x)
        .attr("y1", d => nodesMap[d.from_node_id].y)
        .attr("x2", d => nodesMap[d.to_node_id].x)
        .attr("y2", d => nodesMap[d.to_node_id].y)
        .attr("marker-end", d => `url(${new URL(`#arrow-marker`, window.location.href)})`)
}

function getNodeShapeForType(node: Node): d3.SymbolType {
    if (node.type === 'wait') return d3.symbolCross
    if (node.type === 'logic') return d3.symbolDiamond
    return d3.symbolAsterisk
}

function getNodeColorForStatus(node: Node): '#aaa' | 'red' | 'green' {
    if (node.status === 'waiting') return '#aaa'
    if (node.status === 'triggered') return 'green'
    return 'red'
}

function updateNodes(gNode, nodes, update, onNodeClick, draggable: boolean) {
    // Initialize the nodes
    const node = gNode
      .selectAll("path")
      .data(nodes)
      .join("path")
        .attr("stroke", d => getNodeColorForStatus(d))
        .attr("fill", d => getNodeColorForStatus(d))
        .attr("d", d => d3.symbol(getNodeShapeForType(d))())
        .attr("transform", d => `translate(${d.x}, ${d.y})`)

    node
        .on("click", (event) => {
            onNodeClick(event.currentTarget)
            update()
        })

    if (draggable) {
        node.call(drag(update))
    }
}

function updateLabels(gLabel, nodes) {
    const label = gLabel
        .selectAll("text")
        .data(nodes)
        .join("text")

    label
        .attr("dx", d => d.x)
        .attr("dy", d => d.y - 10)
        .text(d => d.name );
}

export function changeNodeSelection(nodeElement: NodeElement) {
    clearSelection()
    selectNode(nodeElement)
}

// node selection helpers
export function selectNode(nodeElement: NodeElement) {
    nodeElement.classList.add('selected-node')
}

export function getSelectedNodes() {
    return Array.from(document.getElementsByClassName('selected-node'))
}

export function clearSelection() {
    const selectedNodes = getSelectedNodes()
    for (const node of selectedNodes) {
        node.classList.remove('selected-node')
    }
}

export function populateGraph(
    nodes: Node[],
    edges: Edge[],
    options: GraphInput): () => void {
    const {
        onChange,
        nodesDraggable,
        onNodeClick = changeNodeSelection,
    } = options
    const svg = createSvg()
    const [gLink, gNode, gLabel] = createLayers(svg)

    function update() {
        const nodesMap = {}
        nodes.forEach(node => nodesMap[node.id] = node)
        updateLinks(gLink, edges, nodesMap)
        updateNodes(gNode, nodes, update, onNodeClick, nodesDraggable)
        updateLabels(gLabel, nodes)
        
        onChange(nodes, edges)
    }

    const svgNode = svg.node()
    if (svgNode === null) {
        throw new Error('encountered an issue making the svg')
    }

    const graphContainer = document.getElementById('editor-container') as HTMLDivElement
    graphContainer.append(svgNode);
    update()
    return update
}
