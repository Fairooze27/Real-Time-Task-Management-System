from django.urls import path
from .views import (
    LoginView, UserProfileView, ProjectListCreateView, ProjectDetailView,
    TaskListCreateView, TaskDetailView, DashboardView, ChatHistoryView,UsersListView
)
from . import views  # For chat_view

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('projects/', ProjectListCreateView.as_view(), name='project-list'),
    path('projects/<int:pk>/', ProjectDetailView.as_view(), name='project-detail'),
    path('tasks/', TaskListCreateView.as_view(), name='task-list'),
    path('tasks/<int:pk>/', TaskDetailView.as_view(), name='task-detail'),
    path('users/', UsersListView.as_view(), name='users-list'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('chat/history/', ChatHistoryView.as_view(), name='chat-history'),
    path('chat/', views.chat_view, name='chat'),
]