from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Count
from django.http import StreamingHttpResponse
from .serializers import (
    UserSerializer, LoginSerializer, ProjectSerializer, TaskSerializer, ChatHistorySerializer
)
from .models import User, Project, Task, ChatHistory
from .chatbot import get_chat_response  # Part 2
import json
import time

class LoginView(generics.GenericAPIView):
    serializer_class = LoginSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data
        })

class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

    def get_object(self):
        return self.request.user

class IsAdminOrManager(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.role in ['admin', 'manager']

class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Project.objects.all()
        return Project.objects.filter(created_by=user)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [permissions.AllowAny, IsAdminOrManager]

class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'intern':
            return Task.objects.filter(assigned_to=user)
        return Task.objects.all()

class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [permissions.AllowAny]

class DashboardView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        user = request.user
        projects_count = Project.objects.filter(created_by=user).count()
        tasks_completed = Task.objects.filter(assigned_to=user, status='completed').count()
        total_tasks = Task.objects.filter(assigned_to=user).count()
        workload = Task.objects.values('assigned_to__username').annotate(count=Count('id'))
        return Response({
            'projects': projects_count,
            'completed_tasks': tasks_completed,
            'total_tasks': total_tasks,
            'workload': list(workload)
        })


class UsersListView(generics.ListAPIView):
    """Return a list of users. Managers and admins can view the user list to assign tasks."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

class ChatHistoryView(generics.ListAPIView):
    serializer_class = ChatHistorySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return self.request.user.chat_history.order_by('-timestamp')[:20]  # Last 20


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])  # ✅ better than AllowAny
def chat_view(request):
    user = request.user
    data = json.loads(request.body.decode('utf-8'))
    message = data.get('message', '').strip()

    if not message:
        return Response({'error': 'Message required'}, status=400)

    # ✅ Save user message
    ChatHistory.objects.create(user=user, role='user', content=message)

    # ✅ Safely get last 10 messages without any negative queryset slicing
    recent_qs = (
        ChatHistory.objects.filter(user=user)
        .order_by('-timestamp')
        .values('role', 'content')[:10]
    )
    recent_list = list(recent_qs)
    recent_list.reverse()  # oldest first for conversation context
    full_history = recent_list

    # ✅ Get AI response (wrap in try/except to handle errors)
    try:
        response_text = get_chat_response(full_history, message)
    except Exception as e:
        return Response({'error': f'AI response failed: {str(e)}'}, status=500)

    # ✅ Save assistant response
    ChatHistory.objects.create(user=user, role='assistant', content=response_text)

    # ✅ Stream chunks to frontend
    def event_stream():
        words = response_text.split()
        chunk_size = 6  # send 6 words at a time
        for i in range(0, len(words), chunk_size):
            chunk = " ".join(words[i:i+chunk_size])
            if not chunk:
                continue
            yield f"data: {chunk}\n\n"
        yield "data: [DONE]\n\n"

    response = StreamingHttpResponse(event_stream(), content_type='text/event-stream')
    # Improve streaming behavior across proxies/browsers
    response["Cache-Control"] = "no-cache"
    response["X-Accel-Buffering"] = "no"  # Disable buffering on nginx if present
    response["Connection"] = "keep-alive"
    return response