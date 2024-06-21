from django.shortcuts import render, redirect
from .forms import ActivationForm


def activate_game(request):
    # post
        # if the referenced graph exists and is a template (has no template)
        # fully duplicate the referenced graph
        # dupe.template = ref
        # redirect to game viewer
    # show a basic form with a dropdown of all game templates (graphs with no template)
    form = ActivationForm()
    context = {
        "form": form,
    }
    return render(request, "play/activate_game.html", context=context)
