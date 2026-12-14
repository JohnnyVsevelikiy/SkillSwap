from django.db import models, transaction
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _
from skills.models import Skill

class ExchangeRequest(models.Model):
    """
    Заявка на обмен навыками / бронирование обучающей сессии.
    Концепция Банка Времени (Time Banking):
    1 занятие = 1 час времени.
    Ученик переводит 1 час учителю после успешного проведения урока.
    """
    STATUS_CHOICES = [
        ('pending', 'Ожидает подтверждения'),
        ('accepted', 'Подтвержден (готов к проведению)'),
        ('completed', 'Завершен (часы переведены)'),
        ('cancelled', 'Отменен'),
    ]

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="student_exchanges",
        verbose_name="Ученик"
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teacher_exchanges",
        verbose_name="Преподаватель"
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name="exchange_requests",
        verbose_name="Изучаемый навык"
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name="Статус сессии"
    )
    message = models.TextField(
        verbose_name="Сообщение / Цель занятия",
        help_text="Опишите ваши ожидания и удобное время для созвона."
    )
    meeting_link = models.URLField(
        blank=True,
        verbose_name="Ссылка на онлайн-встречу",
        help_text="Google Meet, Zoom, Яндекс Телемост"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Обновлено")

    class Meta:
        verbose_name = "Заявка на обмен навыками"
        verbose_name_plural = "Заявки на обмен навыками"
        ordering = ['-created_at']

    def __str__(self):
        return f"Заявка #{self.id}: {self.student.username} -> {self.teacher.username} ({self.skill.name})"

    def clean(self):
        super().clean()
        # Валидация: нельзя отправлять заявку самому себе
        if self.student_id and self.teacher_id and self.student_id == self.teacher_id:
            raise ValidationError(_("Нельзя отправить заявку на урок самому себе."))

        # Валидация: у ученика должен быть как минимум 1 час на балансе
        if self._state.adding and self.student_id:
            from users.models import User
            student = User.objects.filter(pk=self.student_id).first()
            if student and student.time_balance < 1:
                raise ValidationError(_("Недостаточно часов на балансе. Для бронирования требуется минимум 1 час."))

    def complete_exchange(self):
        """
        Транзакционное завершение урока.
        Списывает 1 час у ученика и начисляет 1 час преподавателю.
        Использует select_for_update() и transaction.atomic для защиты от race conditions.
        """
        if self.status != 'accepted':
            raise ValidationError(f"Нельзя завершить урок в статусе '{self.get_status_display()}'. Допустимо только после подтверждения.")

        from users.models import User

        with transaction.atomic():
            # Блокируем строки пользователей в БД на время транзакции
            student_locked = User.objects.select_for_update().get(pk=self.student_id)
            teacher_locked = User.objects.select_for_update().get(pk=self.teacher_id)

            if student_locked.time_balance < 1:
                raise ValidationError(f"У ученика {student_locked.username} недостаточно часов на балансе (текущий баланс: {student_locked.time_balance}).")

            # Транзакционный перевод времени
            student_locked.time_balance -= 1
            teacher_locked.time_balance += 1

            student_locked.save(update_fields=['time_balance'])
            teacher_locked.save(update_fields=['time_balance'])

            self.status = 'completed'
            self.save(update_fields=['status', 'updated_at'])

        return True


class Review(models.Model):
    """
    Отзыв об уроках.
    Оставляется ТОЛЬКО учеником и ТОЛЬКО после статуса 'completed'.
    """
    exchange = models.OneToOneField(
        ExchangeRequest,
        on_delete=models.CASCADE,
        related_name="review",
        verbose_name="Сессия обмена"
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        verbose_name="Оценка (1-5)",
        help_text="Оцените полезность и понятность материала"
    )
    comment = models.TextField(
        verbose_name="Текст отзыва",
        help_text="Что вам понравилось, чему вы научились?"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата отзыва")

    class Meta:
        verbose_name = "Отзыв о преподавателе"
        verbose_name_plural = "Отзывы о преподавателях"
        ordering = ['-created_at']

    def __str__(self):
        return f"Отзыв к уроку #{self.exchange_id}: {self.rating}★"

    def clean(self):
        super().clean()
        if self.exchange.status != 'completed':
            raise ValidationError(_("Отзыв можно оставить только после завершения занятия."))


class Message(models.Model):
    """
    Внутренний чат и уведомления между пользователями SkillSwap.
    Поддерживает диалоги, автообновление через HTMX/AJAX и пометку о прочтении.
    """
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_messages",
        verbose_name="Отправитель"
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="received_messages",
        verbose_name="Получатель"
    )
    text = models.TextField(
        verbose_name="Текст сообщения"
    )
    timestamp = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
        verbose_name="Время отправки"
    )
    is_read = models.BooleanField(
        default=False,
        db_index=True,
        verbose_name="Прочитано"
    )

    class Meta:
        verbose_name = "Сообщение чата"
        verbose_name_plural = "Сообщения чата"
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.sender.username} -> {self.receiver.username} ({self.timestamp:%H:%M}): {self.text[:30]}"
