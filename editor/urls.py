from django.urls import path
import editor.views


app_name = 'editor'

urlpatterns = [
    path("", editor.views.list_graphs),
    path("graphs/", editor.views.list_graphs, name="graph_overview"),
    path("edit_graph/", editor.views.edit_graph, name="graph_editor"),
    path("edit_graph/<str:graph_id>", editor.views.edit_graph, name="graph_editor"),
    path("activate_game/", editor.views.activate_game, name="game_activate"),
    path("view_game/<int:game_id>", editor.views.view, name="game_view"),
    path("update/", editor.views.update, name="update_node"),
]
