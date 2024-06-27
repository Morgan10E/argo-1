import type { Node, Edge, NodeElement } from "../generic/types"
import { populateGraph, getSelectedNodes, clearSelection, selectNode, changeNodeSelection } from "../generic/graph"
import { getSerializedData } from "../generic/read_serialized_data"


const nodes = getSerializedData<Node[]>('nodes')
const edges = getSerializedData<Edge[]>('edges')

const nodesInput = document.getElementById('nodes-input') as HTMLInputElement
const edgesInput = document.getElementById('edges-input') as HTMLInputElement
function updateFormInputs(nodes: Node[], edges: Edge[]) {
    nodesInput.value = JSON.stringify(nodes)
    edgesInput.value = JSON.stringify(edges)
}

const nodeTypeSelect = document.getElementById('node-type') as HTMLSelectElement
const nodeDataContainer = document.getElementById('node-data-container') as HTMLDivElement
function revealNodeDataIfRelevant() {
  if (nodeTypeSelect.value === 'action' || nodeTypeSelect.value === 'logic') {
    nodeDataContainer.classList.remove('hidden')
  } else {
    nodeDataContainer.classList.add('hidden')
  }
}

const nodeInputControls = document.getElementById('node-inputs') as HTMLDivElement
const nodeNameInput = document.getElementById('node-name') as HTMLInputElement
const nodeDataInput = document.getElementById('node-data') as HTMLTextAreaElement
function setNodeSelected(clickedNodeElement: NodeElement) {
    const nodeData = clickedNodeElement.__data__
    nodeInputControls.classList.remove('hidden')
    changeNodeSelection(clickedNodeElement)
    nodeNameInput.value = nodeData.name
    nodeDataInput.value = JSON.stringify(nodeData.node_data, undefined, 2)
    nodeTypeSelect.value = nodeData.type
    revealNodeDataIfRelevant()
}

function addEdges(clickedNodeElement: NodeElement) {
    const nodeData = clickedNodeElement.__data__
    // @ts-ignore
    const selectedNodes = getSelectedNodes().map(node => node.__data__)
    const targetNode = nodeData
    for (const selectedNode of selectedNodes) {
        const newEdge: Edge = {
            from_node_id: selectedNode.id,
            to_node_id: targetNode.id,
        }
        const matchingEdges = edges.filter(existingEdge => existingEdge.from_node_id === newEdge.from_node_id && existingEdge.to_node_id === newEdge.to_node_id)
        if (matchingEdges.length === 0) {
            edges.push(newEdge)
        }
    }
}

function deleteEdges(clickedNodeElement: NodeElement) {
    const nodeData = clickedNodeElement.__data__
    // @ts-ignore
    const selectedNodes = getSelectedNodes().map(node => node.__data__)
    const targetNode = nodeData
    for (const selectedNode of selectedNodes) {
        for (let i = edges.length - 1; i >= 0; i--) {
          if (edges[i].from_node_id === selectedNode.id && edges[i].to_node_id === targetNode.id) {
            edges.splice(i, 1)
          }
        }
    }
}

const modeInput = document.getElementById('editing-mode') as HTMLSelectElement
function createNodeOnClickCallback(nodes: Node[], edges: Edge[]) {
    modeInput.value = 'node-select'
    function onNodeClick(nodeElement: NodeElement) {
        // clear current selection
        // TODO allow multiple select
        if (modeInput.value === 'node-select') {
            setNodeSelected(nodeElement)
        } else if (modeInput.value === 'edge-add') {
            addEdges(nodeElement)
        } else if (modeInput.value === 'edge-delete') {
            deleteEdges(nodeElement)
        }
    }
    return onNodeClick
}

const onNodeClick = createNodeOnClickCallback(nodes, edges)

const updateGraph = populateGraph(nodes, edges, { onChange: updateFormInputs, nodesDraggable: true, onNodeClick })

function addNode() {
    const nodeName = `placeholder-${Math.ceil(Math.random() * 1000)}`
    nodes.push({
        id: nodeName,
        name: nodeName,
        x: 0,
        y: 0,
        type: 'wait',
        node_data: '',
        status: 'waiting',
    })
    updateGraph()
}
const addNodeButton = document.getElementById('add-node') as HTMLButtonElement
addNodeButton.addEventListener('click', addNode)

// input callbacks

nodeNameInput.addEventListener('input', () => {
  const selectedNodes = getSelectedNodes()
  for (const node of selectedNodes) {
      // @ts-ignore
      node.__data__.name = nodeNameInput.value
  }
  updateGraph()
})

nodeTypeSelect.addEventListener('change', () => {
  revealNodeDataIfRelevant()
  const selectedNodes = getSelectedNodes()
  for (const node of selectedNodes) {
      // @ts-ignore
      node.__data__.type = nodeTypeSelect.value
  }
  updateGraph()
})

nodeDataInput.addEventListener('input', () => {
  const selectedNodes = getSelectedNodes()
  for (const node of selectedNodes) {
      // @ts-ignore
      node.__data__.node_data = JSON.parse(nodeDataInput.value)
  }
  updateGraph()
})
