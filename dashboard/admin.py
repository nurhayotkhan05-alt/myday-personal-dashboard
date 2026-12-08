from django.contrib import admin
from .models import Profile, Habit, HabitCompletion, NewsFeedback, DailyAction

admin.site.register(Profile)
admin.site.register(Habit)
admin.site.register(HabitCompletion)
admin.site.register(NewsFeedback)
admin.site.register(DailyAction)
