from rest_framework import serializers
from django.utils import timezone
from .models import Profile, Habit, HabitCompletion, NewsFeedback, DailyAction


class ProfileSerializer(serializers.ModelSerializer):
    age = serializers.IntegerField(read_only=True)
    zodiac = serializers.CharField(read_only=True)

    class Meta:
        model = Profile
        fields = ['id', 'name', 'birth_date', 'interests', 'age', 'zodiac']

    def validate_birth_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError('Дата рождения не может быть в будущем.')
        return value


class HabitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Habit
        fields = ['id', 'profile', 'title', 'description', 'created_at']
        read_only_fields = ['id', 'profile', 'created_at']


class HabitCompletionSerializer(serializers.ModelSerializer):
    class Meta:
        model = HabitCompletion
        fields = ['id', 'habit', 'date', 'is_completed']
        read_only_fields = ['id', 'habit']


class NewsFeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsFeedback
        fields = ['id', 'profile', 'title', 'source', 'url', 'feedback', 'created_at']
        read_only_fields = ['id', 'profile', 'created_at']


class DailyActionSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyAction
        fields = ['id', 'profile', 'action_type', 'result', 'action_date']
        read_only_fields = ['id', 'profile', 'result', 'action_date']
