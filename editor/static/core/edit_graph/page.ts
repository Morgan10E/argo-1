import type { Node, Edge } from "./types"

function getSerializedData<T>(elementId: string): T | undefined {
  const element = document.getElementById(elementId)
  if (element === null) {
    console.error(`Element with ID ${elementId} not found`)
    return undefined
  }
  if (element.textContent === null) {
    console.error(`Element with ID ${elementId} had no text content`)
    return undefined
  }
  return JSON.parse(element.textContent) as T;
}

const nodes = getSerializedData<Node[]>('nodes')
const edges = getSerializedData<Edge[]>('edges')
