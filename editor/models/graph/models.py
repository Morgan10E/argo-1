from django.db import models


class Graph(models.Model):
    """
    Represents a single logic graph
    """

    id = models.AutoField(primary_key=True)
    
    # Relationships
    template = models.ForeignKey("Graph", on_delete=models.PROTECT, blank=True, null=True, help_text="If null, this graph is a template. If not, this graph is a game instance of the referenced template. Templates with live games can no longer be deleted.")

    # Attributes
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return f"{self.name} (#{self.id})"


class Node(models.Model):
    """
    Represents a logical node in a graph. Node types include:
    wait - will be triggered by an external force, e.g. client hits the endpoint
    action - immediately triggers when able to do so (either no inputs or all inputs triggered); polled by clients to know when they should activate
    logic - triggers based on the type of logic; e.g. if, and, or

    Node statuses include:
    waiting - not yet triggered; if a 'wait' node, expect a heartbeat from clients
    triggered - node has been activated
    errored - something has gone wrong; e.g. hasn't received heartbeats longer than timeout
    """

    id = models.AutoField(primary_key=True)
    
    # Relationships
    graph = models.ForeignKey("Graph", on_delete=models.CASCADE)
    
    # Attributes
    name = models.CharField(max_length=100)
    x = models.IntegerField()
    y = models.IntegerField()

    type = models.CharField(max_length=100, help_text="The type of node; examples: wait, action, logic")
    status = models.CharField(max_length=100, help_text="The current status of this node; examples: waiting, triggered, errored")

    node_data = models.JSONField(blank=True, null=True)
    
    def __str__(self):
        return f"{self.name} (#{self.id})"
    

class Edge(models.Model):
    id = models.AutoField(primary_key=True)

    from_node = models.ForeignKey("Node", on_delete=models.CASCADE, related_name="parent")
    to_node = models.ForeignKey("Node", on_delete=models.CASCADE, related_name="child")
    
    def __str__(self):
        return f"{self.from_node} -> {self.to_node}"
