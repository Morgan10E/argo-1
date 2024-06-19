import type { Node, Edge } from "./types"
import { populateGraph, getSelectedNodes } from "./graph"

function getSerializedData<T>(elementId: string): T {
  const element = document.getElementById(elementId)
  if (element === null) {
    throw new Error(`Element with ID ${elementId} not found`)
  }
  if (element.textContent === null) {
    throw new Error(`Element with ID ${elementId} had no text content`)
  }
  return JSON.parse(element.textContent) as T;
}

const nodes = getSerializedData<Node[]>('nodes')
const edges = getSerializedData<Edge[]>('edges')

function updateFormInputs(nodes: Node[], edges: Edge[]) {
  const nodesInput = document.getElementById('nodes-input') as HTMLInputElement
  const edgesInput = document.getElementById('edges-input') as HTMLInputElement
  nodesInput.value = JSON.stringify(nodes)
  edgesInput.value = JSON.stringify(edges)
}

const updateGraph = populateGraph(nodes, edges, { onChange: updateFormInputs, nodesDraggable: true })

function updateSelectedNodeNamesOnNodeNameChange(update: () => void) {
  const nodeNameInput = document.getElementById('node-name') as HTMLInputElement
  nodeNameInput.addEventListener('input', () => {
      const selectedNodes = getSelectedNodes()
      for (const node of selectedNodes) {
          // @ts-ignore
          node.__data__.name = nodeNameInput.value
      }
      update()
  })
}

updateSelectedNodeNamesOnNodeNameChange(updateGraph)
