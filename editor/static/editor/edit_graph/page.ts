import type { Node, Edge } from "./types"
import { populateGraph } from "./graph"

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

const graphContainer = document.getElementById('editor-container') as HTMLDivElement

populateGraph(graphContainer, nodes, edges)
