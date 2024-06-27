from .models import Node, Edge, Graph
from typing import TypedDict


class SerializedNode(TypedDict):
    id: int | str
    name: str
    x: int
    y: int
    type: str
    status: str
    node_data: dict


def serialize_node(node: Node) -> SerializedNode:
    return {
        "id": node.id,
        "name": node.name,
        "x": node.x,
        "y": node.y,
        "type": node.type,
        "status": node.status,
        "node_data": node.node_data,
    }


class SerializedEdge(TypedDict):
    id: int | str
    from_node_id: int
    to_node_id: int


def serialize_edge(edge: Edge) -> SerializedEdge:
    return {
        "id": edge.id,
        "from_node_id": edge.from_node.id,
        "to_node_id": edge.to_node.id,
    }


class SerializedGraph(TypedDict):
    id: int | str
    name: str

    nodes: list[SerializedNode]
    edges: list[SerializedEdge]


def serialize_graph(graph: Graph) -> SerializedGraph:
    graph_nodes = Node.objects.filter(graph=graph)
    graph_edges = Edge.objects.filter(to_node__in=graph_nodes)
    graph_nodes = [serialize_node(node) for node in graph_nodes]
    graph_edges = set(graph_edges)
    graph_edges = [serialize_edge(edge) for edge in graph_edges]
    return {
        "id": graph.id,
        "name": graph.name,
        "edges": graph_edges,
        "nodes": graph_nodes,
    }
