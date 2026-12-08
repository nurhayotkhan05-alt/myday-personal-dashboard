import json
import os
import random
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Profile, Habit, HabitCompletion, NewsFeedback, DailyAction
from .serializers import (
    ProfileSerializer,
    HabitSerializer,
    HabitCompletionSerializer,
    NewsFeedbackSerializer,
    DailyActionSerializer,
)


# Har bir foydalanuvchi faqat o'z profiliga tegishli ma'lumotlarni oladi.
def get_user_profile(request):
    return get_object_or_404(Profile, user=request.user)


@api_view(['GET', 'POST', 'PUT'])
@permission_classes([IsAuthenticated])
def profile_api(request):
    if request.method == 'GET':
        profile = get_user_profile(request)
        return Response(ProfileSerializer(profile).data)

    if request.method == 'POST':
        if Profile.objects.filter(user=request.user).exists():
            return Response({'error': 'Профиль уже существует.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = ProfileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    profile = get_user_profile(request)
    serializer = ProfileSerializer(profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def habits_api(request):
    profile = get_user_profile(request)

    if request.method == 'GET':
        habits = Habit.objects.filter(profile=profile)
        return Response(HabitSerializer(habits, many=True).data)

    serializer = HabitSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(profile=profile)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def habit_detail_api(request, habit_id):
    profile = get_user_profile(request)
    habit = get_object_or_404(Habit, id=habit_id, profile=profile)

    if request.method == 'GET':
        return Response(HabitSerializer(habit).data)

    if request.method == 'PUT':
        serializer = HabitSerializer(habit, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(profile=profile)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    habit.delete()
    return Response({'message': 'Привычка удалена.'}, status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def completions_api(request):
    profile = get_user_profile(request)

    if request.method == 'GET':
        completions = HabitCompletion.objects.filter(habit__profile=profile)
        habit_id = request.GET.get('habit_id')
        selected_date = request.GET.get('date')
        if habit_id:
            completions = completions.filter(habit_id=habit_id)
        if selected_date:
            completions = completions.filter(date=selected_date)
        return Response(HabitCompletionSerializer(completions, many=True).data)

    habit_id = request.data.get('habit')
    habit = get_object_or_404(Habit, id=habit_id, profile=profile)
    serializer = HabitCompletionSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(habit=habit)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def calendar_api(request):
    profile = get_user_profile(request)
    completions = HabitCompletion.objects.filter(habit__profile=profile).order_by('date')
    return Response(HabitCompletionSerializer(completions, many=True).data)


@api_view(['GET', 'POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def news_feedback_api(request):
    profile = get_user_profile(request)

    if request.method == 'GET':
        feedback = NewsFeedback.objects.filter(profile=profile)
        return Response(NewsFeedbackSerializer(feedback, many=True).data)

    if request.method == 'DELETE':
        NewsFeedback.objects.filter(profile=profile).delete()
        return Response({'message': 'Отзывы сброшены.'})

    serializer = NewsFeedbackSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(profile=profile)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def news_api(request):
    profile = get_user_profile(request)
    api_key = os.environ.get('NEWS_API_KEY', '')

    if not api_key:
        return Response(
            {'error': 'News API key не настроен. Добавьте NEWS_API_KEY в переменные окружения.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    query = profile.interests if profile.interests else 'technology'
    params = urlencode({'q': query, 'language': 'ru', 'sortBy': 'publishedAt', 'pageSize': 10, 'apiKey': api_key})
    url = 'https://newsapi.org/v2/everything?' + params
    try:
        req = Request(url, headers={'User-Agent': 'MyDay/1.0'})
        with urlopen(req, timeout=10) as response:
            data = json.loads(response.read().decode('utf-8'))
        if data.get('status') != 'ok':
            return Response({'error': 'Не удалось получить новости от поставщика.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        articles = []
        for item in data.get('articles', []):
            articles.append({
                'title': item.get('title') or '',
                'description': item.get('description') or '',
                'source': (item.get('source') or {}).get('name', ''),
                'url': item.get('url') or '',
                'published_at': item.get('publishedAt'),
                'image': item.get('urlToImage'),
                'reason': 'Подобрано по вашим интересам: ' + query,
            })
        return Response({'articles': articles, 'count': len(articles)})
    except (HTTPError, URLError, TimeoutError, ValueError):
        return Response({'error': 'Сервис новостей временно недоступен.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def daily_action_api(request):
    profile = get_user_profile(request)

    if request.method == 'GET':
        actions = DailyAction.objects.filter(profile=profile).order_by('-action_date', '-id')
        return Response(DailyActionSerializer(actions, many=True).data)

    action_type = request.data.get('action_type')

    if action_type == 'horoscope':
        results = [
            'Сегодня хороший день, чтобы узнать что-то новое.',
            'Не спешите: небольшие шаги тоже ведут к цели.',
            'Найдите время для себя и своих планов.',
        ]
        result = random.choice(results)
    elif action_type == 'tarot':
        cards = [
            'Солнце — оптимизм и ясность',
            'Звезда — надежда и вдохновение',
            'Отшельник — размышление и терпение',
            'Маг — творчество и инициатива',
            'Мир — завершение и развитие',
        ]
        result = random.choice(cards)
    elif action_type == 'dice':
        result = str(random.randint(1, 6))
    else:
        return Response({'error': 'action_type должен быть horoscope, tarot или dice'}, status=status.HTTP_400_BAD_REQUEST)

    action = DailyAction.objects.create(
        profile=profile,
        action_type=action_type,
        result=result,
    )
    return Response(DailyActionSerializer(action).data, status=status.HTTP_201_CREATED)
