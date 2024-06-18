// hack to get typing but avoid the 'require' on compilation: https://stackoverflow.com/questions/48305957/typescript-and-d3
// we import d3 in the HTML
import * as _d3 from "d3";

declare global {
  const d3: typeof _d3;
}

import { Edge, Node } from "./types";

const width = 640;
const height = 400;

function getFirstChildWithClassname(element, classname: string) {
    return element.getElementsByClassName(classname)[0]
}

export function populateGraph(graphContainer: HTMLDivElement, nodes: Node[], edges: Edge[]) {
    const nodesMap = {}
    nodes.forEach(node => nodesMap[node.id] = node)
    const links = edges.map(link => ({ source: nodesMap[link.from_node_id], target: nodesMap[link.to_node_id] }));
  
    // Create the SVG container, a layer for the links and a layer for the nodes.
    const svg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [-width / 2, -height / 2, width, height])
        .attr("style", "max-width: 100%; height: auto; font: 10px sans-serif; user-select: none; border: 1px solid red");

    // arrowhead definition
    svg.append("defs").append("marker")
        .attr("id", "arrow-marker")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 38)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", 'M0,-5L10,0L0,5');
  
    const gLink = svg.append("g")
        .attr("fill", "none")
        .attr("stroke", "#555")
        .attr("stroke-opacity", 0.4)
        .attr("stroke-width", 1.5);
  
    const gNode = svg.append("g")
        .attr("cursor", "pointer")
        .attr("pointer-events", "all");

    const gLabel = svg.append("g")
        .attr("class", "labels");
  
    
    const nodesInput = document.getElementById('nodes-input') as HTMLInputElement
    const edgesInput = document.getElementById('edges-input') as HTMLInputElement
    function update() {
        const link = gLink
          .attr("stroke", "#aaa")
          .selectAll("line")
          .data(links)
          .join("line")
      
        // Initialize the nodes
        const node = gNode
          .attr("stroke", "#aaa")
          .selectAll("path")
          .data(nodes)
          .join("path")
            .attr("d", d3.symbol(d3.symbolAsterisk)) // node radius
            // @ts-ignore 
            .call(drag())
            .on("click", onNodeClick)

        const label = gLabel
            .selectAll("text")
            .data(nodes)
            .join("text")

        link
            .attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y)
            .attr("marker-end", d => `url(${new URL(`#arrow-marker`, window.location.href)})`);
    
        node
            .attr("transform", d => `translate(${d.x}, ${d.y})`)

        label
            .attr("dx", d => d.x)
            .attr("dy", d => d.y - 10)
            .text(d => d.name );

        nodesInput.value = JSON.stringify(nodes)
        edgesInput.value = JSON.stringify(links.map(link => { return { from_node_id: link.source.id, to_node_id: link.target.id }}))
    }

    const nodeInputControls = getFirstChildWithClassname(graphContainer, 'node-inputs')
    function selectNode(nodeElement) {
        nodeElement.classList.add('selected-node')
        nodeInputControls.classList.remove('hidden')
    }
    
    function getSelectedNodes() {
        return Array.from(graphContainer.getElementsByClassName('selected-node'))
    }

    function clearSelection() {
        const selectedNodes = getSelectedNodes()
        for (const node of selectedNodes) {
            node.classList.remove('selected-node')
        }
        nodeInputControls.classList.add('hidden')
    }

    const nodeNameInput = document.getElementById('node-name') as HTMLInputElement
    nodeNameInput.addEventListener('input', () => {
        const selectedNodes = getSelectedNodes()
        for (const node of selectedNodes) {
            // @ts-ignore
            node.__data__.name = nodeNameInput.value
        }
        update()
    })

    const modeInput = document.getElementById('editing-mode') as HTMLSelectElement
    function onNodeClick(event) {
        // clear current selection
        // TODO allow multiple select
        if (modeInput.value === 'node-select') {
            clearSelection()
            selectNode(event.currentTarget)
            nodeNameInput.value = event.currentTarget.__data__.name
        } else if (modeInput.value === 'edge-add') {
            // @ts-ignore
            const selectedNodes = getSelectedNodes().map(node => node.__data__)
            const targetNode = event.currentTarget.__data__
            for (const selectedNode of selectedNodes) {
                const newLink = {
                    source: selectedNode,
                    target: targetNode,
                }
                if (links.filter(link => link.source === newLink.source && link.target === newLink.target).length === 0) {
                    links.push(newLink)
                }
                // TODO update edges?
            }
            update()
        }
    }
  
  
    function drag() {    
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

    function addNode() {
        const nodeName = `placeholder-${Math.ceil(Math.random() * 1000)}`
        nodes.push({
            id: nodeName,
            name: nodeName,
            x: 0,
            y: 0,
        })
        update()
    }
    const addNodeButton = getFirstChildWithClassname(graphContainer, 'add-node')
    addNodeButton.addEventListener('click', addNode)

    const svgNode = svg.node()
    if (svgNode === null) {
        throw new Error('encountered an issue making the svg')
    }
    graphContainer.append(svgNode);
    update()
}
