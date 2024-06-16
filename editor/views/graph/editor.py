from django.shortcuts import render, redirect
import editor.models as models
from django.contrib.auth.decorators import login_required


def list_graphs(request):
    graphs = models.Graph.objects.all()
    context = { "graphs": graphs }
    return render(request, "editor/list_graphs.html", context)


def edit_graph(request, graph_id=None):
    """

    """
    context = {}
    return render(request, "editor/edit_graph.html", context)
