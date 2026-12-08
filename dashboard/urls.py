from django.urls import path
from . import views, api

urlpatterns = [
    path('', views.index, name='index'),

    path('api/profile/', api.profile_api, name='api_profile'),
    path('api/habits/', api.habits_api, name='api_habits'),
    path('api/habits/<int:habit_id>/', api.habit_detail_api, name='api_habit_detail'),
    path('api/completions/', api.completions_api, name='api_completions'),
    path('api/calendar/', api.calendar_api, name='api_calendar'),
    path('api/news/', api.news_api, name='api_news'),
    path('api/news/feedback/', api.news_feedback_api, name='api_news_feedback'),
    path('api/daily-action/', api.daily_action_api, name='api_daily_action'),
]
