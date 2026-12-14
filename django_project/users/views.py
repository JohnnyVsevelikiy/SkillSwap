from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth import get_user_model, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.db.models import Avg, Count
from django.core.paginator import Paginator
from exchanges.models import Review, ExchangeRequest
from skills.models import UserSkill, Category, Skill
from .forms import CustomUserCreationForm, UserProfileForm, AddUserSkillForm

User = get_user_model()


def teacher_profile_view(request, user_id):
    """
    Задача 3: Публичный профиль преподавателя (/user/<int:user_id>/).
    Отображает:
    - Личные данные, био, аватар, telegram_contact, баланс часов
    - Навыки, которым обучает ('teach') с уровнями и описанием
    - Навыки, которые хочет выучить ('learn')
    - Отзывы от реальных учеников по завершенным урокам
    - Средний звездный рейтинг и статистику занятий
    - Кнопку записи на урок с проверкой баланса времени.
    Запрос оптимизирован с prefetch_related во избежание N+1.
    """
    teacher = get_object_or_404(
        User.objects.prefetch_related(
            'user_skills__skill__category'
        ),
        pk=user_id
    )

    # Навыки, сгруппированные по типу
    teach_skills = teacher.user_skills.filter(skill_type='teach').select_related('skill', 'skill__category')
    learn_skills = teacher.user_skills.filter(skill_type='learn').select_related('skill', 'skill__category')

    # Отзывы от учеников только по успешно завершенным урокам
    reviews = Review.objects.filter(
        exchange__teacher=teacher,
        exchange__status='completed'
    ).select_related(
        'exchange__student',
        'exchange__skill'
    ).order_by('-created_at')

    # Агрегация рейтинга
    rating_stats = reviews.aggregate(
        avg_rating=Avg('rating'),
        total_reviews=Count('id')
    )
    avg_rating = round(rating_stats['avg_rating'], 1) if rating_stats['avg_rating'] else None
    total_reviews = rating_stats['total_reviews'] or 0

    # Проверка возможности записи для текущего пользователя
    can_book = False
    cannot_book_reason = None

    if request.user.is_authenticated:
        if request.user.id == teacher.id:
            cannot_book_reason = "self"
        elif request.user.time_balance < 1:
            cannot_book_reason = "low_balance"
        elif not teach_skills.exists():
            cannot_book_reason = "no_teach_skills"
        else:
            can_book = True
    else:
        cannot_book_reason = "anonymous"

    completed_lessons_count = teacher.teacher_exchanges.filter(status='completed').count()

    context = {
        'teacher': teacher,
        'teach_skills': teach_skills,
        'learn_skills': learn_skills,
        'reviews': reviews,
        'avg_rating': avg_rating,
        'total_reviews': total_reviews,
        'completed_lessons_count': completed_lessons_count,
        'can_book': can_book,
        'cannot_book_reason': cannot_book_reason,
    }
    return render(request, 'users/teacher_profile.html', context)


@login_required
def profile_view(request):
    """
    Личный кабинет авторизованного пользователя:
    - Редактирование профиля
    - Управление своими навыками (добавление / удаление)
    - Просмотр текущего баланса времени.
    """
    if request.method == 'POST':
        if 'update_profile' in request.POST:
            profile_form = UserProfileForm(request.POST, request.FILES, instance=request.user)
            if profile_form.is_valid():
                profile_form.save()
                messages.success(request, "Профиль успешно обновлен!")
                return redirect('users:profile')
        elif 'add_skill' in request.POST:
            skill_form = AddUserSkillForm(request.POST)
            if skill_form.is_valid():
                user_skill = skill_form.save(commit=False)
                user_skill.user = request.user
                try:
                    user_skill.save()
                    messages.success(request, f"Навык «{user_skill.skill.name}» успешно добавлен в ваш список!")
                except Exception:
                    messages.warning(request, "Этот навык уже был добавлен в выбранную категорию (учу / хочу изучить).")
                return redirect('users:profile')
    else:
        profile_form = UserProfileForm(instance=request.user)
        skill_form = AddUserSkillForm()

    user_teach_skills = request.user.user_skills.filter(skill_type='teach').select_related('skill', 'skill__category')
    user_learn_skills = request.user.user_skills.filter(skill_type='learn').select_related('skill', 'skill__category')

    context = {
        'profile_form': profile_form,
        'skill_form': skill_form,
        'user_teach_skills': user_teach_skills,
        'user_learn_skills': user_learn_skills,
    }
    return render(request, 'users/profile.html', context)


@login_required
def delete_user_skill_view(request, skill_id):
    """Удаление навыка из своего профиля."""
    user_skill = get_object_or_404(UserSkill, pk=skill_id, user=request.user)
    skill_name = user_skill.skill.name
    user_skill.delete()
    messages.info(request, f"Навык «{skill_name}» удален из вашего профиля.")
    return redirect('users:profile')


def register_view(request):
    """Регистрация нового пользователя с начислением 1 приветственного часа."""
    if request.user.is_authenticated:
        return redirect('skills:catalog')

    if request.method == 'POST':
        form = CustomUserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, f"Добро пожаловать, {user.username}! Вам начислен 1 приветственный час в Банк Времени.")
            return redirect('users:profile')
    else:
        form = CustomUserCreationForm()

    return render(request, 'users/register.html', {'form': form})


def custom_404_view(request, exception=None):
    """
    Задача 4: Красивый кастомный шаблон ошибки 404 (Страница не найдена).
    """
    return render(request, '404.html', status=404)


def custom_500_view(request):
    """
    Задача 4: Красивый кастомный шаблон ошибки 500 (Внутренняя ошибка сервера).
    """
    return render(request, '500.html', status=500)
from django.shortcuts import get_object_or_404
from django.db.models import Avg
from exchanges.models import Review

def public_profile(request, user_id):
    profile_user = get_object_or_404(User, id=user_id)
    teach_skills = profile_user.user_skills.filter(skill_type='teach')
    learn_skills = profile_user.user_skills.filter(skill_type='learn')

    # Отзывы об этом преподавателе
    reviews = Review.objects.filter(exchange__teacher=profile_user).order_by('-created_at')
    avg_rating = reviews.aggregate(Avg('rating'))['rating__avg']
    if avg_rating:
        avg_rating = round(avg_rating, 1)

    return render(request, 'users/public_profile.html', {
        'profile_user': profile_user,
        'teach_skills': teach_skills,
        'learn_skills': learn_skills,
        'reviews': reviews,
        'avg_rating': avg_rating,
    })