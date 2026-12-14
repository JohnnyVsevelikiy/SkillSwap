from django.test import TestCase, Client
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from skills.models import Category, Skill, UserSkill
from exchanges.models import ExchangeRequest, Review, Message

User = get_user_model()


class SkillSwapTestCase(TestCase):
    def setUp(self):
        # Создаем пользователей
        self.alice = User.objects.create_user(
            username='alice',
            email='alice@example.com',
            password='password123',
            time_balance=3,
            telegram_contact='@alice_dev'
        )
        self.bob = User.objects.create_user(
            username='bob',
            email='bob@example.com',
            password='password123',
            time_balance=1,
            telegram_contact='@bob_polyglot'
        )
        self.charlie = User.objects.create_user(
            username='charlie',
            email='charlie@example.com',
            password='password123',
            time_balance=0,  # нулевой баланс
            telegram_contact='@charlie_art'
        )

        # Категории и навыки
        self.it_cat = Category.objects.create(name='IT и разработка')
        self.lang_cat = Category.objects.create(name='Иностранные языки')
        self.art_cat = Category.objects.create(name='Творчество')

        self.python_skill = Skill.objects.create(category=self.it_cat, name='Python')
        self.english_skill = Skill.objects.create(category=self.lang_cat, name='Английский язык')
        self.guitar_skill = Skill.objects.create(category=self.art_cat, name='Игра на гитаре')

        # Alice: учит Python, хочет выучить Английский
        UserSkill.objects.create(user=self.alice, skill=self.python_skill, skill_type='teach', level='advanced')
        UserSkill.objects.create(user=self.alice, skill=self.english_skill, skill_type='learn', level='beginner')

        # Bob: учит Английский, хочет выучить Python (Идеальное совпадение для Alice!)
        UserSkill.objects.create(user=self.bob, skill=self.english_skill, skill_type='teach', level='advanced')
        UserSkill.objects.create(user=self.bob, skill=self.python_skill, skill_type='learn', level='beginner')

        # Charlie: учит Гитару, хочет выучить Английский (не взаимно с Alice)
        UserSkill.objects.create(user=self.charlie, skill=self.guitar_skill, skill_type='teach', level='middle')
        UserSkill.objects.create(user=self.charlie, skill=self.english_skill, skill_type='learn', level='beginner')

    def test_smart_match_algorithm(self):
        """Тест алгоритма взаимного подбора (Smart Match)."""
        # Для Alice навыки:
        my_learn_ids = list(self.alice.user_skills.filter(skill_type='learn').values_list('skill_id', flat=True))
        my_teach_ids = list(self.alice.user_skills.filter(skill_type='teach').values_list('skill_id', flat=True))

        matched_users = User.objects.filter(
            user_skills__skill_type='teach',
            user_skills__skill_id__in=my_learn_ids
        ).filter(
            user_skills__skill_type='learn',
            user_skills__skill_id__in=my_teach_ids
        ).exclude(id=self.alice.id).distinct()

        # Bob должен быть в результатах, Charlie не должен
        self.assertIn(self.bob, matched_users)
        self.assertNotIn(self.charlie, matched_users)
        self.assertEqual(matched_users.count(), 1)

    def test_cannot_book_lesson_to_self(self):
        """Нельзя отправить заявку самому себе."""
        exchange = ExchangeRequest(
            student=self.alice,
            teacher=self.alice,
            skill=self.python_skill,
            message="Хочу позаниматься сам с собой"
        )
        with self.assertRaises(ValidationError):
            exchange.clean()

    def test_zero_balance_cannot_book(self):
        """Пользователь с 0 часов не может забронировать урок."""
        exchange = ExchangeRequest(
            student=self.charlie,  # time_balance = 0
            teacher=self.bob,
            skill=self.english_skill,
            message="У меня нет часов"
        )
        with self.assertRaises(ValidationError):
            exchange.clean()

    def test_complete_exchange_atomic_time_transfer(self):
        """Тест транзакционного перевода часов: student -1 час, teacher +1 час."""
        exchange = ExchangeRequest.objects.create(
            student=self.alice,
            teacher=self.bob,
            skill=self.english_skill,
            status='accepted',
            message="Договорились о занятии"
        )

        initial_alice_balance = self.alice.time_balance  # 3
        initial_bob_balance = self.bob.time_balance      # 1

        # Завершаем сессию
        exchange.complete_exchange()

        # Обновляем объекты из БД
        self.alice.refresh_from_db()
        self.bob.refresh_from_db()
        exchange.refresh_from_db()

        self.assertEqual(exchange.status, 'completed')
        self.assertEqual(self.alice.time_balance, initial_alice_balance - 1)
        self.assertEqual(self.bob.time_balance, initial_bob_balance + 1)

    def test_review_validation(self):
        """Отзыв можно оставить только после completed."""
        exchange = ExchangeRequest.objects.create(
            student=self.alice,
            teacher=self.bob,
            skill=self.english_skill,
            status='pending',
            message="Урок в ожидании"
        )

        review = Review(
            exchange=exchange,
            rating=5,
            comment="Отличный урок!"
        )
        with self.assertRaises(ValidationError):
            review.clean()

    def test_message_creation_and_unread(self):
        """Тест сообщений в чате и флага is_read."""
        msg = Message.objects.create(
            sender=self.alice,
            receiver=self.bob,
            text="Привет! Давай проведем урок?"
        )
        self.assertFalse(msg.is_read)

        # Bob открывает диалог, помечаем прочитанным
        Message.objects.filter(sender=self.alice, receiver=self.bob).update(is_read=True)
        msg.refresh_from_db()
        self.assertTrue(msg.is_read)
