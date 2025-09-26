import type { Node, Edge, NodeElement } from "../generic/types"
import { getSerializedData } from "../generic/read_serialized_data"
import { populateGraph, getSelectedNodes, changeNodeSelection } from "../generic/graph"

const gameId = getSerializedData<number>('game-id')

const nodes = getSerializedData<Node[]>('nodes')
const edges = getSerializedData<Edge[]>('edges')

const nodeMap: { [nodeId: number]: Node } = {}
nodes.forEach(nodeData => {
    nodeMap[nodeData.id] = nodeData
})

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

function onNodeUpdate(messageData: { node_id: number, node_status: string }) {
    const { node_id, node_status } = messageData
    nodeMap[node_id].status = node_status
    updateGraph()
}

function addMessage(message: string, tag: 'info' | 'success' | 'error') {
    const messagesContainer = document.getElementById('page-messages') as HTMLUListElement
    const errorMessage = document.createElement('li')
    errorMessage.classList.add(tag)
    errorMessage.innerText = message
    messagesContainer.append(errorMessage)
}

// set up socket
// TODO generalize this for easy reuse on other pages
const chatSocket = new WebSocket(
    'ws://'
    + window.location.host
    + '/ws/game/'
    + gameId
    + '/'
);

chatSocket.onmessage = function(e) {
    const data = JSON.parse(e.data);
    onNodeUpdate(data)
};

chatSocket.onclose = function(e) {
    console.error('Websocket connection closed unexpectedly')
    addMessage('Websocket connection closed unexpectedly', 'error')
};

// chatSocket.send(jsonblob)
