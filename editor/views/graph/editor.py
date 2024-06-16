from django.shortcuts import render, redirect
import editor.models as models
from django.contrib.auth.decorators import login_required  # TODO: only admin can make new graphs
from django.contrib import messages


def list_graphs(request):
    graphs = models.Graph.objects.all()
    context = { "graphs": graphs }
    return render(request, "editor/list_graphs.html", context)


def edit_graph(request, graph_id=None):
    """

    """
    if graph_id is not None and not models.Graph.objects.filter(id=graph_id).exists():
        messages.error(request, f"Graph with id '{graph_id}' not found")
        return redirect("editor/list_graphs")
    if request.method == "POST":
        # save
        pass
    if graph_id is not None:
        graph = models.Graph.objects.get(id=graph_id)
        graph_name = graph.name
        # TODO: could this query take advantage of graphql?
        graph_nodes = models.Node.objects.filter(graph=graph)
        graph_edges = models.Edge.objects.filter(to_node__in=graph_nodes)
        # TODO: serialize
        graph_nodes = list(graph_nodes)
        graph_edges = list(set(graph_edges))
    else:
        graph_name = "New graph"
        graph_nodes = []
        graph_edges = []
    context = {
        "name": graph_name,
        "nodes": graph_nodes,
        "edges": graph_edges,
    }
    return render(request, "editor/edit_graph.html", context)
