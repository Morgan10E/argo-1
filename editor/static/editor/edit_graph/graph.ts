// hack to get typing but avoid the 'require' on compilation: https://stackoverflow.com/questions/48305957/typescript-and-d3
// we import d3 in the HTML
import * as _d3 from "d3";

declare global {
  const d3: typeof _d3;
}

import { Edge, Node } from "./types";

const width = 640;
const height = 400;

export function populateGraph(graphContainer: HTMLDivElement, nodes: Node[], edges: Edge[], onChange?: (graphData: { nodes: Node[], edges: Edge[] }) => void) {
    const nodesMap = {}
  nodes.forEach(node => nodesMap[node.id] = node)
  const links = edges.map(link => ({ source: nodesMap[link.from_node_id], target: nodesMap[link.to_node_id] }));
  
    // Create the SVG container, a layer for the links and a layer for the nodes.
    const svg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [-width / 2, -height / 2, width, height])
        .attr("style", "max-width: 100%; height: auto; font: 10px sans-serif; user-select: none;");
  
    const gLink = svg.append("g")
        .attr("fill", "none")
        .attr("stroke", "#555")
        .attr("stroke-opacity", 0.4)
        .attr("stroke-width", 1.5);
  
    const gNode = svg.append("g")
        .attr("cursor", "pointer")
        .attr("pointer-events", "all");
  
    
    function update() {
        var link = gLink
          .attr("stroke", "#aaa")
          .selectAll("line")
          .data(links)
          .join("line")
      
        // Initialize the nodes
        var node = gNode
          .attr("r", 5) // node radius
          .selectAll("circle")
          .data(nodes)
          .join("circle")
            .call(drag());

        link
            .attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y);
    
        node
            .attr("cx", d => d.x)
            .attr("cy", d => d.y);

        console.log(nodes, edges)
    // TODO onChange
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
        const nodeName = `placeholder-${Math.random()}`
        nodes.push({
            id: nodeName,
            name: nodeName,
            x: 0,
            y: 0,
        })
        update()
    }
    const addNodeButton = graphContainer.getElementsByClassName("add-node")[0]
    addNodeButton.addEventListener('click', addNode)

    const svgNode = svg.node()
    if (svgNode === null) {
        throw new Error('encountered an issue making the svg')
    }
    graphContainer.append(svgNode);
}
