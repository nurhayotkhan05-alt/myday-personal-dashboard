# MyDay Backend API

Backend API проекта MyDay разработан в простом стиле function-based views, аналогичном проекту NEWSUZ. Django REST Framework используется для работы с JSON-ответами и сериализаторами. ViewSet и Router не используются.

## Установка и запуск

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Перед созданием профиля необходимо создать пользователя через Django Admin. После этого отправить POST-запрос на `/api/profile/` с параметрами `name`, `birth_date` и `interests`.

## API Endpoints

| Метод | URL | Описание |
|---|---|---|
| GET, POST, PUT | `/api/profile/` | Просмотр, создание и обновление профиля |
| GET, POST | `/api/habits/` | Получение списка привычек и создание новой |
| GET, PUT, DELETE | `/api/habits/<id>/` | Получение, обновление и удаление привычки |
| GET, POST | `/api/completions/` | Работа с историей выполнения привычек |
| GET | `/api/calendar/?profile_id=1` | История выполнения привычек в календаре |
| GET | `/api/news/?profile_id=1` | Получение новостей через NewsAPI |
| GET, POST, DELETE | `/api/news/feedback/` | Работа с отзывами о новостях |
| GET, POST | `/api/daily-action/` | Получение результатов Horoscope, Tarot или Dice |

## Безопасность API

Для защиты API используется система разрешений Django REST Framework.

- `DEFAULT_PERMISSION_CLASSES` установлен в `IsAuthenticated`.
- Для API-функций используется декоратор `@permission_classes([IsAuthenticated])`.
- Доступ к данным ограничивается профилем текущего пользователя через `request.user`.
- Пользователь может просматривать и изменять только собственные данные.
- Поля `profile` и `habit` в соответствующих сериализаторах доступны только для чтения, чтобы клиент не мог самостоятельно назначать владельца данных.

Для работы с API пользователь должен авторизоваться через Django Session Authentication. При POST, PUT и DELETE запросах необходимо передавать CSRF-токен.

## Дополнительная информация

- Для получения новостей необходимо настроить переменную окружения `NEWS_API_KEY`.
- Если API-ключ отсутствует, сервис возвращает статус 503 с соответствующим сообщением.
- Для `daily-action` поддерживаются типы: `horoscope`, `tarot` и `dice`.
- Результаты Horoscope, Tarot и Dice генерируются только после POST-запроса. Эти функции предназначены исключительно для развлечения и не являются предсказаниями.
- Frontend пока не интегрирован с API. Подключение JavaScript-запросов является следующим этапом разработки.

## Проверка

Синтаксис Python был проверен. Однако проверка Django через `manage.py check` и реальные HTTP-тесты не были выполнены, поскольку Django не был установлен в рабочей среде разработки.