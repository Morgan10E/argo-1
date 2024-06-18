from .models import Node, Edge
from typing import TypedDict


class SerializedNode(TypedDict):
    id: int | str
    name: str
    x: int
    y: int


def serialize_node(node: Node) -> SerializedNode:
    return {
        "id": node.id,
        "name": node.name,
        "x": node.x,
        "y": node.y,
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
