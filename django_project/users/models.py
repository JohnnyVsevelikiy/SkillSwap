from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models import Avg

class User(AbstractUser):
    """
    Кастомная модель пользователя платформы SkillSwap.
    Включает аватар, имя, фамилию, возраст, баланс времени (Time Banking), контакты и био.
    """
    bio = models.TextField(
        blank=True,
        verbose_name="О себе / Опыт",
        help_text="Расскажите о своем опыте, интересах и подходе к преподаванию."
    )
    avatar = models.ImageField(
        upload_to='avatars/',
        blank=True,
        null=True,
        verbose_name="Аватар профиля"
    )
    age = models.PositiveIntegerField(
        null=True,
        blank=True,
        verbose_name="Возраст",
        help_text="Укажите ваш возраст (например: 25)"
    )
    time_balance = models.PositiveIntegerField(
        default=1,
        verbose_name="Баланс часов (Time Banking)",
        help_text="Каждый новый участник получает 1 приветственный час для первого урока."
    )
    telegram_contact = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Telegram (@username)",
        help_text="Для оперативной связи после подтверждения урока."
    )

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"

    def __str__(self):
        full_name = self.get_full_name()
        return f"{full_name} (ID: #{self.id})" if full_name else f"{self.username} (ID: #{self.id})"

    def get_average_rating(self):
        """
        Вычисляет средний рейтинг преподавателя по отзывам о проведенных уроках.
        Исключает N+1 при вызове через оптимизированные запросы.
        """
        from exchanges.models import ExchangeRequest
        result = ExchangeRequest.objects.filter(
            teacher=self,
            status='completed',
            review__isnull=False
        ).aggregate(Avg('review__rating'))
        
        avg = result.get('review__rating__avg')
        return round(avg, 1) if avg else None

    def get_completed_lessons_count(self):
        """Количество успешно проведенных уроков в качестве преподавателя."""
        return self.teacher_exchanges.filter(status='completed').count()
