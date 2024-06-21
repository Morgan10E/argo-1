from django.shortcuts import render, redirect
from django.http import HttpRequest
from django.contrib import messages
from .forms import ActivationForm
import editor.models.graph.services as graph_services
import editor.models.graph.models as graph_models


def activate_game(request: HttpRequest):
    if request.method == "POST":
        form = ActivationForm(request.POST)
        if form.is_valid():
            template = form.cleaned_data['game_template']
            try:
                game_id = graph_services.activate_game(graph=template)
            except graph_services.GraphIsNotTemplateError as e:
                messages.error(request, f"{e}")
            else:
                messages.success(request, f"Activated game {game_id}")
                # TODO: return redirect(f"/editor/view_game/{game_id}")
    form = ActivationForm()
    context = {
        "form": form,
    }
    return render(request, "play/activate_game.html", context=context)
