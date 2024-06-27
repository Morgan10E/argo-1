from django.shortcuts import render, redirect
from django.http import HttpRequest
import editor.models as models
import editor.models.graph.serializers as graph_serializers
import editor.models.graph.services as graph_services
from django.contrib.auth.decorators import login_required  # TODO: only admin can make new graphs
from django.contrib import messages
import json


def list_graphs(request):
    graphs = models.Graph.objects.all()
    context = { "graphs": graphs }
    return render(request, "editor/list_graphs.html", context)


def get_graph_data_from_request(request: HttpRequest):
    graph_name = request.POST['graph-name']
    nodes = json.loads(request.POST['nodes-input'])
    edges = json.loads(request.POST['edges-input'])
    return graph_name, nodes, edges


def edit_graph(request, graph_id=None):
    """

    """
    if graph_id is not None and not models.Graph.objects.filter(id=graph_id).exists():
        messages.error(request, f"Graph with id '{graph_id}' not found")
        return redirect("/editor/list_graphs")
    if request.method == "POST":
        graph_name, graph_nodes, graph_edges = get_graph_data_from_request(request)
        try:
            graph_id = graph_services.save_graph(name=graph_name, nodes=graph_nodes, edges=graph_edges, graph_id=graph_id)
        except Exception as e:
            messages.error(request, f"Encountered unexpected error: {e}")
        else:
            messages.success(request, f"Successfully saved graph!")
            return redirect(f"/editor/edit_graph/{graph_id}")
    if graph_id is not None:
        graph = models.Graph.objects.get(id=graph_id)
        if graph.template is not None:
            messages.warning(request, f"This graph is not a template and cannot be edited. Edit template graph {graph.template.id}.")
        serialized_graph = graph_serializers.serialize_graph(graph)
    else:
        serialized_graph = {
            "name": "New graph",
            "nodes": [],
            "edges": [],
        }
    context = {
        "node_types": ["wait", "action", "logic"],
    }
    context.update(serialized_graph)
    return render(request, "editor/edit_graph.html", context)
