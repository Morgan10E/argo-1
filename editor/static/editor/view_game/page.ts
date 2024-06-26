import type { Node, Edge, NodeElement } from "../generic/types"
import { getSerializedData } from "../generic/read_serialized_data"
import { populateGraph, getSelectedNodes, changeNodeSelection } from "../generic/graph"


const nodes = getSerializedData<Node[]>('nodes')
const edges = getSerializedData<Edge[]>('edges')

const nodeDetails = document.getElementById('node-section') as HTMLDivElement
const nodeName = document.getElementById('node-name') as HTMLHeadingElement
const nodeId = document.getElementById('node-id') as HTMLInputElement

function onNodeClick(nodeElement: NodeElement) {
    changeNodeSelection(nodeElement)
    const nodeData = nodeElement.__data__
    nodeDetails.classList.remove('hidden')
    nodeName.innerText = nodeData.name
    nodeId.value = nodeData.id
}

const updateGraph = populateGraph(nodes, edges, { onChange: () => {}, nodesDraggable: false, onNodeClick })
