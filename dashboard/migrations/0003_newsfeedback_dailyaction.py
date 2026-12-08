from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ('dashboard', '0002_profile_name'),
    ]

    operations = [
        migrations.CreateModel(
            name='NewsFeedback',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=300)),
                ('source', models.CharField(blank=True, max_length=200)),
                ('url', models.URLField(blank=True)),
                ('feedback', models.CharField(choices=[('like', 'Интересно'), ('dislike', 'Не интересно')], max_length=10)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('profile', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='news_feedback', to='dashboard.profile')),
            ],
        ),
        migrations.CreateModel(
            name='DailyAction',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('action_type', models.CharField(choices=[('horoscope', 'Гороскоп'), ('tarot', 'Карта Таро'), ('dice', 'Кубик')], max_length=20)),
                ('result', models.CharField(max_length=300)),
                ('action_date', models.DateField(auto_now_add=True)),
                ('profile', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='daily_actions', to='dashboard.profile')),
            ],
        ),
    ]
