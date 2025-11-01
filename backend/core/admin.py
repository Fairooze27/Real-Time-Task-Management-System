from django.contrib import admin
from .models import User, Project, Task, ChatHistory

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role']

admin.site.register([Project, Task, ChatHistory])