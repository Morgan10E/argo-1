from django.db import models


class Graph(models.Model):
    """
    Represents a single logic graph
    """

    id = models.AutoField(primary_key=True)
    
    # Relationships
    # N/A

    # Attributes
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return f"{self.name} (#{self.id})"


class Node(models.Model):
    """
    Represents a logical node in a graph
    """

    id = models.AutoField(primary_key=True)
    
    # Relationships
    graph = models.ForeignKey("Graph", on_delete=models.CASCADE)
    
    # Attributes
    name = models.CharField(max_length=100)
    x = models.IntegerField()
    y = models.IntegerField()
    
    def __str__(self):
        return f"{self.name} (#{self.id})"
    

class Edge(models.Model):
    id = models.AutoField(primary_key=True)

    from_node = models.ForeignKey("Node", on_delete=models.CASCADE, related_name="parent")
    to_node = models.ForeignKey("Node", on_delete=models.CASCADE, related_name="child")
    
    def __str__(self):
        return f"{self.from_node} -> {self.to_node}"
