from .serializers import SerializedNode, SerializedEdge
from .models import Graph, Node, Edge
from django.db import transaction


def _filter_nodes(nodes: list[SerializedNode]) -> tuple[list[SerializedNode], list[SerializedNode]]:
    """
    Separates new nodes from existing nodes. New nodes are identified by having a "placeholder" prefix on their ID.
    """
    new_nodes = []
    old_nodes = []
    for node in nodes:
        if not isinstance(node['id'], int):  # if not an int, assumed to be "placeholder-<random number>"
            new_nodes.append(node)
        else:
            old_nodes.append(node)
    return new_nodes, old_nodes


def _create_new_nodes(graph: Graph, nodes: list[SerializedNode]) -> dict[int, int]:
    """
    Creates new nodes for the graph, and returns a map of the placeholder id -> new id for use in creating edges.
    """
    placeholder_to_new_node_map: dict[str, str] = {}
    for node in nodes:
        new_node = Node.objects.create(graph=graph, name=node['name'], x=node['x'], y=node['y'])
        placeholder_to_new_node_map[node['id']] = new_node.id
    return placeholder_to_new_node_map


def _update_old_nodes(nodes: list[SerializedNode]):
    """
    Updates existing nodes with new names and positions.
    """
    for node in nodes:
        old_node = Node.objects.get(id=node['id'])
        old_node.name = node['name']
        old_node.x = node['x']
        old_node.y = node['y']
        old_node.save()


def _overwrite_placeholder_edge_ids(edges: list[SerializedEdge], placeholder_to_node_id: dict[int, int]):
    for edge in edges:
        if edge['from_node_id'] in placeholder_to_node_id:
            edge['from_node_id'] = placeholder_to_node_id[edge['from_node_id']]
        if edge['to_node_id'] in placeholder_to_node_id:
            edge['to_node_id'] = placeholder_to_node_id[edge['to_node_id']]


def _update_edges(edges: list[SerializedEdge]) -> list[int]:
    """
    Get the 'from' and 'to' node IDs from the edge. If an ID is a placeholder ID, get the actual ID from the placeholder_to_node_id dict.
    Returns a list of all edge IDs in the graph.
    """
    edge_ids = []
    for edge in edges:
        from_node_id = edge['from_node_id']
        to_node_id = edge['to_node_id']
        try:
            found_edge = Edge.objects.get(from_node__id=from_node_id, to_node__id=to_node_id)
            edge_ids.append(found_edge.id)
        except Edge.DoesNotExist:
            from_node = Node.objects.get(id=from_node_id)
            to_node = Node.objects.get(id=to_node_id)
            new_edge = Edge.objects.create(from_node=from_node, to_node=to_node)
            edge_ids.append(new_edge.id)
    return edge_ids


def save_graph(name: str, nodes: list[SerializedNode], edges: list[SerializedEdge], graph_id: int = None) -> int:
    if graph_id is None:
        # making a new graph!
        graph = Graph()
    else:
        graph = Graph.objects.get(id=graph_id)
    new_nodes, old_nodes = _filter_nodes(nodes)
    with transaction.atomic():
        graph.name = name
        graph.save()
        _update_old_nodes(old_nodes)
        new_nodes = _create_new_nodes(graph, new_nodes)
        _overwrite_placeholder_edge_ids(edges, new_nodes)
        edge_ids = _update_edges(edges)
        unused_edges = Edge.objects.filter(to_node__graph=graph).exclude(id__in=edge_ids)
        for edge in unused_edges:
            edge.delete()
    return graph.id

