from django.shortcuts import redirect
from django.http import HttpRequest, HttpResponseBadRequest, Http404, HttpResponseNotAllowed
from editor.models import Graph, Node
import editor.models.graph.services as graph_services


def get_value_from_post_request(request: HttpRequest, key: str) -> str:
    return request.POST[key]


def get_data_from_post_request(request: HttpRequest, keys: list[str]) -> list[str]:
    errors = []
    values = []
    for key in keys:
        try:
            values.append(get_value_from_post_request(request, key))
        except KeyError:
            errors.append(key)
    if len(errors) > 0:
        raise KeyError(f"Keys not found in POST request: {", ".join(errors)}")
    return values


# TODO: django rest framework the following endpoints?


def update(request: HttpRequest):
    if request.method != "POST":
        return HttpResponseBadRequest("Expected a POST request")
    try:
        game_id, node_id, status = get_data_from_post_request(request, ['game-id', 'node-id', 'status'])
    except KeyError as e:
        return HttpResponseBadRequest(str(e))
    
    try:
        graph_services.update_game_node(game=game_id, node=node_id, status=status)
    except Graph.DoesNotExist:
        return Http404(f"Game {game_id} not found")
    except graph_services.GraphIsTemplateError:
        return HttpResponseNotAllowed(f"Game {game_id} is a template and node statuses cannot be changed")
    except Node.DoesNotExist:
        return Http404(f"Node {node_id} not found")
    except ValueError as e:
        return HttpResponseBadRequest(str(e))

    return redirect(f"/editor/view_game/{game_id}")
