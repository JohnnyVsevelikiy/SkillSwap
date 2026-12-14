from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import get_user_model
from django.contrib import messages
from django.db import transaction
from django.db.models import Q, Max, Count, Prefetch
from django.http import HttpResponse, JsonResponse
from django.core.exceptions import ValidationError
from skills.models import Skill, UserSkill
from .models import ExchangeRequest, Review, Message

User = get_user_model()


@login_required
def smart_match_view(request):
    """
    ЗАДАЧА 1: Алгоритм взаимного подбора (Smart Match / Бартер).
    
    Алгоритм находит других пользователей, у которых:
    1) Они учат хотя бы одному навыку, который текущий пользователь хочет выучить (skill_type='learn').
    2) Они хотят выучить хотя бы один навык, которому текущий пользователь может научить (skill_type='teach').
    
    Запрос реализован через фильтрацию Django ORM без N+1 проблем:
    - Сначала извлекаются списки ID навыков текущего пользователя (my_learn_ids и my_teach_ids).
    - Затем единым запросом с prefetch_related находятся пользователи с пересекающимися навыками.
    - Для каждой карточки вычисляются конкретные взаимные навыки («Они научат вас» и «Вы научите их»).
    """
    user = request.user

    # 1. Списки ID навыков текущего пользователя
    my_learn_ids = list(
        user.user_skills.filter(skill_type='learn').values_list('skill_id', flat=True)
    )
    my_teach_ids = list(
        user.user_skills.filter(skill_type='teach').values_list('skill_id', flat=True)
    )

    # Если пользователь еще не указал оба типа навыков — выводим дружелюбную подсказку
    has_teach = len(my_teach_ids) > 0
    has_learn = len(my_learn_ids) > 0

    matches_data = []

    if has_teach and has_learn:
        # 2. Поиск пользователей, у которых есть ОБА условия взаимности
        matched_users = User.objects.filter(
            # Условие А: Они учат тому, что я хочу выучить
            user_skills__skill_type='teach',
            user_skills__skill_id__in=my_learn_ids
        ).filter(
            # Условие Б: Они хотят выучить то, чему учу я
            user_skills__skill_type='learn',
            user_skills__skill_id__in=my_teach_ids
        ).exclude(
            id=user.id
        ).distinct().prefetch_related(
            Prefetch(
                'user_skills',
                queryset=UserSkill.objects.select_related('skill', 'skill__category')
            ),
            'teacher_exchanges__review'
        )

        # 3. Формирование структуры карточек взаимного обмена
        for partner in matched_users:
            all_partner_skills = list(partner.user_skills.all())

            # Что партнер может преподать текущему пользователю
            they_teach = [
                us for us in all_partner_skills 
                if us.skill_type == 'teach' and us.skill_id in my_learn_ids
            ]

            # Что партнер хочет изучить от текущего пользователя
            they_learn = [
                us for us in all_partner_skills 
                if us.skill_type == 'learn' and us.skill_id in my_teach_ids
            ]

            if they_teach and they_learn:
                matches_data.append({
                    'partner': partner,
                    'they_teach': they_teach,
                    'they_learn': they_learn,
                    'avg_rating': partner.get_average_rating(),
                    'completed_count': partner.get_completed_lessons_count(),
                    'synergy_score': len(they_teach) + len(they_learn),
                })

        # Сортируем: сначала самые идеальные совпадения с наибольшим числом взаимных навыков
        matches_data.sort(key=lambda x: (-x['synergy_score'], -(x['avg_rating'] or 0)))

    context = {
        'matches': matches_data,
        'has_teach': has_teach,
        'has_learn': has_learn,
        'my_teach_count': len(my_teach_ids),
        'my_learn_count': len(my_learn_ids),
    }
    return render(request, 'exchanges/match.html', context)


@login_required
def dialog_list_view(request):
    """
    ЗАДАЧА 2: Список всех диалогов пользователя.
    Показывает каждого собеседника, последнее сообщение, время и счетчик непрочитанных.
    """
    user = request.user

    # Все сообщения с участием текущего пользователя
    messages_qs = Message.objects.filter(
        Q(sender=user) | Q(receiver=user)
    ).select_related('sender', 'receiver').order_by('-timestamp')

    partners_dict = {}
    for msg in messages_qs:
        partner = msg.receiver if msg.sender == user else msg.sender
        if partner.id not in partners_dict:
            # Считаем количество непрочитанных от этого собеседника
            unread_count = Message.objects.filter(
                sender=partner,
                receiver=user,
                is_read=False
            ).count()

            partners_dict[partner.id] = {
                'partner': partner,
                'last_message': msg,
                'unread_count': unread_count,
            }

    conversations = list(partners_dict.values())

    return render(request, 'exchanges/dialog_list.html', {'conversations': conversations})


@login_required
def dialog_view(request, user_id):
    """
    ЗАДАЧА 2: Страница диалога с конкретным пользователем.
    - Автоматически помечает входящие сообщения как прочитанные.
    - Поддерживает отправку сообщения как обычным POST, так и через HTMX / AJAX.
    """
    partner = get_object_or_404(User, pk=user_id)

    if partner.id == request.user.id:
        messages.warning(request, "Нельзя вести диалог с самим собой.")
        return redirect('exchanges:dialog_list')

    # При входе в диалог помечаем все входящие от партнера как прочитанные
    Message.objects.filter(
        sender=partner,
        receiver=request.user,
        is_read=False
    ).update(is_read=True)

    # Обработка отправки нового сообщения
    if request.method == 'POST':
        text = request.POST.get('text', '').strip()
        if text:
            new_msg = Message.objects.create(
                sender=request.user,
                receiver=partner,
                text=text
            )
            # Если запрос сделан через HTMX — возвращаем обновленный список сообщений
            if request.headers.get('HX-Request'):
                chat_messages = Message.objects.filter(
                    Q(sender=request.user, receiver=partner) |
                    Q(sender=partner, receiver=request.user)
                ).select_related('sender', 'receiver').order_by('timestamp')
                return render(request, 'exchanges/partials/messages_list.html', {
                    'chat_messages': chat_messages,
                    'partner': partner,
                })
        return redirect('exchanges:dialog', user_id=partner.id)

    chat_messages = Message.objects.filter(
        Q(sender=request.user, receiver=partner) |
        Q(sender=partner, receiver=request.user)
    ).select_related('sender', 'receiver').order_by('timestamp')

    context = {
        'partner': partner,
        'chat_messages': chat_messages,
    }
    return render(request, 'exchanges/dialog.html', context)


@login_required
def dialog_messages_partial(request, user_id):
    """
    ЗАДАЧА 2: Частичный HTML со списком сообщений для HTMX / polling без перезагрузки страницы.
    hx-get="{% url 'exchanges:dialog_messages' partner.id %}" hx-trigger="every 3s"
    """
    partner = get_object_or_404(User, pk=user_id)

    # Помечаем прочитанными в реальном времени при поллинге открытого диалога
    Message.objects.filter(
        sender=partner,
        receiver=request.user,
        is_read=False
    ).update(is_read=True)

    chat_messages = Message.objects.filter(
        Q(sender=request.user, receiver=partner) |
        Q(sender=partner, receiver=request.user)
    ).select_related('sender', 'receiver').order_by('timestamp')

    return render(request, 'exchanges/partials/messages_list.html', {
        'chat_messages': chat_messages,
        'partner': partner,
    })


@login_required
def book_exchange_view(request, teacher_id):
    """
    Создание заявки на обучающую сессию (ExchangeRequest).
    Проверяет:
    - Запрет на запись к себе
    - Наличие минимум 1 часа на балансе студента (Time Banking)
    - Наличие выбранного навыка в преподаваемых навыках учителя.
    """
    teacher = get_object_or_404(User, pk=teacher_id)

    if request.user.id == teacher.id:
        messages.error(request, "Вы не можете записаться на занятие к самому себе.")
        return redirect('users:teacher_profile', user_id=teacher.id)

    if request.user.time_balance < 1:
        messages.error(request, "Недостаточно часов на балансе. Проведите урок для других, чтобы заработать часы!")
        return redirect('users:teacher_profile', user_id=teacher.id)

    if request.method == 'POST':
        skill_id = request.POST.get('skill_id')
        message_text = request.POST.get('message', '').strip()
        meeting_link = request.POST.get('meeting_link', '').strip()

        skill = get_object_or_404(Skill, pk=skill_id)

        try:
            exchange = ExchangeRequest(
                student=request.user,
                teacher=teacher,
                skill=skill,
                message=message_text,
                meeting_link=meeting_link,
                status='pending'
            )
            exchange.full_clean()
            exchange.save()

            # Создаем первое сообщение в диалоге, чтобы открыть чат
            intro_text = f"Здравствуйте! Я отправил заявку на урок по навыку «{skill.name}». Мое сообщение: {message_text}"
            Message.objects.create(
                sender=request.user,
                receiver=teacher,
                text=intro_text
            )

            messages.success(request, f"Заявка на урок по навыку «{skill.name}» успешно отправлена преподавателю {teacher.username}!")
            return redirect('exchanges:my_exchanges')
        except ValidationError as e:
            messages.error(request, f"Ошибка при отправке: {e.message if hasattr(e, 'message') else e}")
            return redirect('users:teacher_profile', user_id=teacher.id)

    return redirect('users:teacher_profile', user_id=teacher.id)


@login_required
def my_exchanges_view(request):
    """
    Кабинет сессий:
    - Мои уроки как ученика (забронированные занятия)
    - Мои уроки как учителя (запросы от учеников, подтверждение, завершение)
    Оптимизировано с select_related во избежание N+1.
    """
    user = request.user

    as_student = ExchangeRequest.objects.filter(
        student=user
    ).select_related('teacher', 'skill', 'skill__category').prefetch_related('review')

    as_teacher = ExchangeRequest.objects.filter(
        teacher=user
    ).select_related('student', 'skill', 'skill__category').prefetch_related('review')

    context = {
        'as_student': as_student,
        'as_teacher': as_teacher,
    }
    return render(request, 'exchanges/my_exchanges.html', context)


@login_required
def accept_exchange_view(request, exchange_id):
    """Преподаватель подтверждает заявку на занятие."""
    exchange = get_object_or_404(ExchangeRequest, pk=exchange_id, teacher=request.user)

    if exchange.status == 'pending':
        meeting_link = request.POST.get('meeting_link', '').strip()
        if meeting_link:
            exchange.meeting_link = meeting_link
        exchange.status = 'accepted'
        exchange.save()
        messages.success(request, f"Занятие с {exchange.student.username} подтверждено! Ссылка на встречу сохранена.")

        # Уведомляем ученика в чате
        Message.objects.create(
            sender=request.user,
            receiver=exchange.student,
            text=f"Я подтвердил заявку на урок «{exchange.skill.name}»! Ссылка на встречу: {exchange.meeting_link or 'в деталях заявки'}."
        )
    else:
        messages.warning(request, "Эту заявку нельзя подтвердить в текущем статусе.")

    return redirect('exchanges:my_exchanges')


@login_required
def complete_exchange_view(request, exchange_id):
    """
    Завершение обучающей сессии.
    Вызывает транзакционный метод exchange.complete_exchange(),
    который под select_for_update() списывает 1 час у ученика и начисляет 1 час учителю.
    """
    exchange = get_object_or_404(
        ExchangeRequest,
        pk=exchange_id
    )

    # Завершить может либо учитель, либо ученик
    if request.user.id not in [exchange.teacher_id, exchange.student_id]:
        messages.error(request, "У вас нет прав для управления этой сессией.")
        return redirect('exchanges:my_exchanges')

    try:
        exchange.complete_exchange()
        messages.success(
            request,
            f"Сессия успешно завершена! 1 час переведен от {exchange.student.username} к {exchange.teacher.username}."
        )
    except ValidationError as e:
        messages.error(request, str(e.message if hasattr(e, 'message') else e))

    return redirect('exchanges:my_exchanges')


@login_required
def add_review_view(request, exchange_id):
    """
    Добавление отзыва к завершенному уроку.
    Строгие правила безопасности:
    - Отзыв может оставить ТОЛЬКО ученик
    - ТОЛЬКО после статуса 'completed'
    - ТОЛЬКО один отзыв на сессию (OneToOne).
    """
    exchange = get_object_or_404(
        ExchangeRequest,
        pk=exchange_id,
        student=request.user
    )

    if exchange.status != 'completed':
        messages.error(request, "Отзыв можно оставить только после подтвержденного завершения урока.")
        return redirect('exchanges:my_exchanges')

    if hasattr(exchange, 'review'):
        messages.warning(request, "Вы уже оставили отзыв об этом уроке.")
        return redirect('exchanges:my_exchanges')

    if request.method == 'POST':
        rating = request.POST.get('rating')
        comment = request.POST.get('comment', '').strip()

        try:
            rating_val = int(rating)
            if not (1 <= rating_val <= 5):
                raise ValueError()
        except (TypeError, ValueError):
            messages.error(request, "Пожалуйста, укажите корректную оценку от 1 до 5 звезд.")
            return redirect('exchanges:my_exchanges')

        if not comment:
            messages.error(request, "Пожалуйста, напишите краткий комментарий к отзыву.")
            return redirect('exchanges:my_exchanges')

        Review.objects.create(
            exchange=exchange,
            rating=rating_val,
            comment=comment
        )
        messages.success(request, f"Спасибо за ваш отзыв о преподавателе {exchange.teacher.username}!")

    return redirect('exchanges:my_exchanges')
