from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.db.models import Q, Count
from .models import Category, Skill, UserSkill
from .forms import UserSkillForm


def catalog_view(request):
    """
    Каталог навыков и преподавателей.
    Оптимизирован для исключения N+1 через select_related и prefetch_related.
    """
    category_id = request.GET.get('category')
    search_query = request.GET.get('q', '').strip()
    skill_type = request.GET.get('type', 'teach')

    categories = Category.objects.annotate(skills_count=Count('skills')).order_by('name')

    user_skills_qs = UserSkill.objects.select_related(
        'user', 'skill', 'skill__category'
    ).order_by('-created_at')

    if skill_type in ['teach', 'learn']:
        user_skills_qs = user_skills_qs.filter(skill_type=skill_type)

    if category_id and category_id.isdigit():
        user_skills_qs = user_skills_qs.filter(skill__category_id=int(category_id))

    if search_query:
        user_skills_qs = user_skills_qs.filter(
            Q(skill__name__icontains=search_query) |
            Q(skill__category__name__icontains=search_query) |
            Q(description__icontains=search_query) |
            Q(barter_wants__icontains=search_query) |
            Q(user__first_name__icontains=search_query) |
            Q(user__last_name__icontains=search_query) |
            Q(user__username__icontains=search_query)
        )

    context = {
        'categories': categories,
        'user_skills': user_skills_qs[:50],
        'teachers': user_skills_qs[:50],
        'selected_category': int(category_id) if category_id and category_id.isdigit() else None,
        'search_query': search_query,
        'query': search_query,
        'skill_type': skill_type,
        'total_found': user_skills_qs.count(),
    }
    return render(request, 'skills/catalog.html', context)


# Алиас для главной страницы
home = catalog_view


def skill_detail_view(request, skill_id):
    """Детальная страница навыка."""
    skill = get_object_or_404(Skill.objects.select_related('category'), pk=skill_id)
    teachers = UserSkill.objects.filter(skill=skill, skill_type='teach').select_related('user')
    learners = UserSkill.objects.filter(skill=skill, skill_type='learn').select_related('user')

    return render(request, 'skills/skill_detail.html', {
        'skill': skill,
        'teachers': teachers,
        'learners': learners,
    })


@login_required
def add_user_skill(request):
    """Добавление навыка в профиль."""
    if request.method == 'POST':
        form = UserSkillForm(request.POST)
        if form.is_valid():
            user_skill = form.save(commit=False)
            user_skill.user = request.user
            user_skill.save()
            messages.success(request, 'Навык успешно добавлен!')
            return redirect('users:profile')
    else:
        form = UserSkillForm()
    return render(request, 'users/profile.html', {'skill_form': form})


@login_required
def delete_user_skill(request, pk):
    """Удаление навыка из профиля."""
    user_skill = get_object_or_404(UserSkill, pk=pk, user=request.user)
    user_skill.delete()
    messages.info(request, 'Навык удален из вашего профиля.')
    return redirect('users:profile')


@login_required
def mutual_matches(request):
    """Перенаправление на страницу взаимного подбора."""
    return redirect('exchanges:smart_match')