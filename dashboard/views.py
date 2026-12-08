from django.shortcuts import render
from .models import Profile, Habit, HabitCompletion


def index(request):
    habits = Habit.objects.all()

    ctx = {'habits': habits}
    return render(request, 'index.html',ctx)