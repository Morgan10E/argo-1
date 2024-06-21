from django import forms
from editor.models import Graph


class ActivationForm(forms.Form):
    game_template = forms.ModelChoiceField(queryset=Graph.objects.filter(template=None))
