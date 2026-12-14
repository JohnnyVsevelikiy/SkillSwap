from django.db import models
from django.conf import settings

class Category(models.Model):
    """Категория навыков (например: Программирование, Иностранные языки, Дизайн)."""
    name = models.CharField(max_length=100, unique=True, verbose_name="Название категории")
    icon = models.CharField(max_length=50, default='bi-tag', verbose_name="Bootstrap Icon класс")

    class Meta:
        verbose_name = "Категория навыков"
        verbose_name_plural = "Категории навыков"
        ordering = ['name']

    def __str__(self):
        return self.name


class Skill(models.Model):
    """Конкретный навык (например: Python, Django, Английский B2, Figma)."""
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="skills",
        verbose_name="Категория"
    )
    name = models.CharField(max_length=150, unique=True, verbose_name="Название навыка")

    class Meta:
        verbose_name = "Навык"
        verbose_name_plural = "Навыки"
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.category.name})"


class UserSkill(models.Model):
    """
    Связка пользователя и навыка:
    - teach: 'Могу научить' (выступает как преподаватель)
    - learn: 'Хочу научиться' (выступает как ученик)
    """
    SKILL_TYPE_CHOICES = [
        ('teach', 'Могу научить'),
        ('learn', 'Хочу научиться'),
    ]

    LEVEL_CHOICES = [
        ('beginner', 'Начинающий (Junior / A1-A2)'),
        ('middle', 'Средний (Middle / B1-B2)'),
        ('advanced', 'Продвинутый (Senior / C1-C2)'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="user_skills",
        verbose_name="Пользователь"
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name="user_skills",
        verbose_name="Навык"
    )
    skill_type = models.CharField(
        max_length=10,
        choices=SKILL_TYPE_CHOICES,
        verbose_name="Тип связи (учу / учусь)"
    )
    level = models.CharField(
        max_length=20,
        choices=LEVEL_CHOICES,
        default='beginner',
        verbose_name="Уровень владения"
    )
    description = models.TextField(
        blank=True,
        verbose_name="Описание предложения / программы",
        help_text="Опишите, чему именно вы можете научить или какую тему хотите разобрать."
    )
    barter_wants = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Готов обменять на",
        help_text="Укажите, какие навыки или дисциплины вы хотели бы получить взамен."
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Добавлено")

    class Meta:
        verbose_name = "Навык пользователя"
        verbose_name_plural = "Навыки пользователей"
        unique_together = ('user', 'skill', 'skill_type')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.get_skill_type_display()}: {self.skill.name}"
