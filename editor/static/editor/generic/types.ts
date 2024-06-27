export type Node = {
    id: string
    name: string
    x: number
    y: number
    type: string
    status: string
    node_data: string
}

export type NodeElement = SVGPathElement & {
    __data__: Node,
}

export type Edge = {
    from_node_id: string
    to_node_id: string
}

export type GraphInput = {
    onChange: (nodes: Node[], edges: Edge[]) => void,
    nodesDraggable: boolean,
    onNodeClick?: (nodeElement: NodeElement) => void,
}
