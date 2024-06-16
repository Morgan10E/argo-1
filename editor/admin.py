from django.contrib import admin
import editor.models as editor_models

admin.site.register(editor_models.Graph)
admin.site.register(editor_models.Node)
admin.site.register(editor_models.Edge)
