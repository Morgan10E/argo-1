from django.urls import path
import editor.views


app_name = 'core'

urlpatterns = [
    path("", editor.views.list_graphs),
    path("graphs/", editor.views.list_graphs, name="graph_overview"),
    path("editor/", editor.views.edit_graph, name="editor"),
]
