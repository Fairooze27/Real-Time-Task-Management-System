import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async

class TaskConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.task_group_name = 'tasks'
        await self.channel_layer.group_add(self.task_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.task_group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        task_id = data['task_id']
        status = data['status']
        await self.update_task_status(task_id, status)
        await self.channel_layer.group_send(
            self.task_group_name,
            {'type': 'task_update', 'task_id': task_id, 'status': status}
        )

    async def task_update(self, event):
        await self.send(text_data=json.dumps({
            'task_id': event['task_id'],
            'status': event['status']
        }))

    @database_sync_to_async
    def update_task_status(self, task_id, status):
        from .models import Task   #avoidng early import error
        task = Task.objects.get(id=task_id)
        task.status = status
        task.save()
