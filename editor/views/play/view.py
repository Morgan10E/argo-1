from django.shortcuts import render, redirect
from django.http import HttpRequest
from django.contrib import messages
from editor.models import Graph
from editor.models.graph.serializers import serialize_graph


def view(request: HttpRequest, game_id: int = None):
    # if game_id is not None and is not a template (has no template)
    # view the current game state
    if game_id is None:
        messages.error(request, "Must provide a game_id to view a game")
        return redirect("/editor/list_graphs")
    try:
        game = Graph.objects.get(id=game_id)
    except Graph.DoesNotExist:
        messages.error(request, f"Game with id {game_id} not found")
        return redirect("/editor/list_graphs")
    if not game.template:
        messages.warning(request, f"Game {game_id} is a template and not an active game and cannot be viewed.")
        return redirect(f"/editor/edit_graph/{game_id}")
    
    serialized_graph = serialize_graph(game)
    context = {
        "game_id": game_id,
        "statuses": ["waiting", "triggered", "errored"],
    }
    context.update(serialized_graph)
    return render(request, "editor/view_game.html", context=context)
