from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, Project, Task, ChatHistory


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role')
        read_only_fields = ('role',)


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs['username'], password=attrs['password'])
        if user:
            attrs['user'] = user
            return attrs
        raise serializers.ValidationError('Invalid credentials.')
    

class ProjectSerializer(serializers.ModelSerializer):
    tasks = serializers.StringRelatedField(many=True, read_only=True)
    class Meta:
        model = Project
        fields = '__all__'

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)
    

class TaskSerializer(serializers.ModelSerializer):
    project = serializers.PrimaryKeyRelatedField(queryset=Project.objects.all())
    assigned_to = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())

    class Meta:
        model = Task
        fields = '__all__'

    def __init__(self, *args, **kwargs):
        # Make assigned_to read-only for non-manager/non-admin users
        super().__init__(*args, **kwargs)
        request = self.context.get('request') if hasattr(self, 'context') else None
        if request and hasattr(request, 'user'):
            user = request.user
            role = getattr(user, 'role', None)
            if role not in ['admin', 'manager']:
                # prevent non-managers from writing assigned_to
                self.fields['assigned_to'].read_only = True

class ChatHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatHistory
        fields = ['id', 'role', 'content', 'timestamp']