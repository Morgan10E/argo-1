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


def _update_node(node: Node, serialized_node: SerializedNode):
    node.name = serialized_node['name']
    node.x = serialized_node['x']
    node.y = serialized_node['y']
    node.type = serialized_node['type']
    node.node_data = serialized_node['node_data']
    node.status = serialized_node['status']
    node.save()


def _create_new_nodes(graph: Graph, nodes: list[SerializedNode]) -> dict[int, int]:
    """
    Creates new nodes for the graph, and returns a map of the placeholder id -> new id for use in creating edges.
    """
    placeholder_to_new_node_map: dict[str, str] = {}
    for node in nodes:
        new_node = Node(
            graph=graph,
        )
        _update_node(new_node, node)
        placeholder_to_new_node_map[node['id']] = new_node.id
    return placeholder_to_new_node_map


def _update_old_nodes(nodes: list[SerializedNode]):
    """
    Updates existing nodes with new names and positions.
    """
    for node in nodes:
        old_node = Node.objects.get(id=node['id'])
        _update_node(old_node, node)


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
        if graph.template is not None:
            raise ValueError(f"Cannot edit graph {graph_id}, as it is an active game and not a template; edit template graph {graph.template.id}")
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


class GraphIsNotTemplateError(ValueError):
    pass

class GraphIsTemplateError(ValueError):
    pass


def activate_game(graph_id: int = None, graph: Graph = None) -> int:
    if graph_id is not None and graph is not None:
        raise ValueError("activate_game expects either graph_id or graph; cannot provide both")
    elif graph_id is None and graph is None:
        raise ValueError("activate_game expects either graph_id or graph")
    if graph_id is not None:
        template = Graph.objects.get(id=graph_id)
    else:
        template = graph

    if template.template is not None:
        raise GraphIsNotTemplateError(f"Graph {graph_id} '{template.name}' is not a template")

    num_games_for_template = len(Graph.objects.filter(template=template))
    graph_nodes = Node.objects.filter(graph=template)
    graph_edges = Edge.objects.filter(to_node__graph=template)
    with transaction.atomic():
        activated_game = Graph.objects.create(name=f"{template.name} - Game {num_games_for_template + 1}", template=template)
        duplicate_nodes: dict[str, Node] = {}
        for node in graph_nodes:
            old_node_id = node.id
            node.id = None
            node.graph = activated_game
            node.save()
            duplicate_nodes[old_node_id] = node
        for edge in graph_edges:
            to_node = duplicate_nodes[edge.to_node.id]
            from_node = duplicate_nodes[edge.from_node.id]
            Edge.objects.create(from_node=from_node, to_node=to_node)
    return activated_game.id


def update_game_node(game: int | str | Graph = None, node: int | str | Node = None, status: str = None):
    if node is None or status is None:
        raise ValueError("Must provide node and new status")

    if isinstance(node, (int, str)):
        node = Node.objects.get(id=node)

    if game is not None:
        if isinstance(game, (int, str)):
            game = Graph.objects.get(id=game)

        if game.template is None:
            raise GraphIsTemplateError(f"Graph {game} is a template and its nodes cannot have status changes.")

        if node.graph != game:
            raise ValueError(f"Node {node} is not a part of game {game}.")

    if status != 'waiting' and status != 'triggered' and status != 'errored':
        raise ValueError(f"Status must be one of: waiting, triggered, errored.")

    node.status = status
    node.save()
