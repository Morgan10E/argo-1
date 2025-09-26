import json
from typing import TypedDict

from channels.generic.websocket import WebsocketConsumer


class NodeData:
    node_id: int
    node_status: str


class NodeUpdateConsumer(WebsocketConsumer):
    def connect(self):
        self.accept()

    def disconnect(self, close_code):
        pass

    def receive(self, data):
        pass
