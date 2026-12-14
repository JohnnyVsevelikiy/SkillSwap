import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'skillswap.settings')
django.setup()

from django.contrib.auth import get_user_model
from skills.models import Category, Skill, UserSkill
from exchanges.models import ExchangeRequest, Review, Message

User = get_user_model()

def seed():
    print("Seeding initial data for SkillSwap...")

    # Создание пользователей с ID, именем, фамилией и возрастом
    alice, _ = User.objects.get_or_create(
        username='alice',
        defaults={
            'first_name': 'Алиса',
            'last_name': 'Иванова',
            'age': 28,
            'email': 'alice@skillswap.local',
            'time_balance': 3,
            'telegram_contact': '@alice_code',
            'bio': 'Senior Python/Django разработчик с опытом 6+ лет. Люблю менторить, объяснять архитектуру, ORM, Docker и асинхронный Python. Хочу подтянуть разговорный английский для международных конференций.'
        }
    )
    alice.age = 28
    alice.set_password('password123')
    alice.save()

    bob, _ = User.objects.get_or_create(
        username='bob',
        defaults={
            'first_name': 'Роберт (Боб)',
            'last_name': 'Смит',
            'age': 32,
            'email': 'bob@skillswap.local',
            'time_balance': 2,
            'telegram_contact': '@bob_english',
            'bio': 'Носитель английского языка (CELTA сертифицированный преподаватель). Живу в Москве, преподаю деловой и разговорный английский. Мечтаю освоить Python и Django для создания собственного стартапа!'
        }
    )
    bob.age = 32
    bob.set_password('password123')
    bob.save()

    elena, _ = User.objects.get_or_create(
        username='elena',
        defaults={
            'first_name': 'Елена',
            'last_name': 'Соколова',
            'age': 26,
            'email': 'elena@skillswap.local',
            'time_balance': 4,
            'telegram_contact': '@elena_uiux',
            'bio': 'Lead Product Designer в EdTech. Эксперт в Figma, дизайн-системах и UX-исследованиях. Изучаю фронтенд и основы веб-разработки.'
        }
    )
    elena.age = 26
    elena.set_password('password123')
    elena.save()

    dmitry, _ = User.objects.get_or_create(
        username='dmitry',
        defaults={
            'first_name': 'Дмитрий',
            'last_name': 'Морозов',
            'age': 29,
            'email': 'dmitry@skillswap.local',
            'time_balance': 1,
            'telegram_contact': '@dmitry_datasci',
            'bio': 'Data Scientist. Преподаю машинное обучение, Pandas, SQL и визуализацию данных. Хочу научиться играть на акустической гитаре.'
        }
    )
    dmitry.age = 29
    dmitry.set_password('password123')
    dmitry.save()

    # Дополнительные преподаватели кафедры
    victor, _ = User.objects.get_or_create(
        username='victor',
        defaults={
            'first_name': 'Виктор',
            'last_name': 'Васильев',
            'age': 34,
            'email': 'victor@skillswap.local',
            'time_balance': 3,
            'telegram_contact': '@victor_math',
            'bio': 'Преподаватель высшей математики и теории вероятностей. Объясняю линейную алгебру, математический анализ и доказательства.'
        }
    )
    victor.age = 34
    victor.set_password('password123')
    victor.save()

    sofia, _ = User.objects.get_or_create(
        username='sofia',
        defaults={
            'first_name': 'София',
            'last_name': 'Шнайдер',
            'age': 27,
            'email': 'sofia@skillswap.local',
            'time_balance': 2,
            'telegram_contact': '@sofia_german',
            'bio': 'Преподаватель немецкого языка (уровень C1 TestDaF). Помогаю освоить грамматику и разговорную речь.'
        }
    )
    sofia.age = 27
    sofia.set_password('password123')
    sofia.save()

    mikhail, _ = User.objects.get_or_create(
        username='mikhail',
        defaults={
            'first_name': 'Михаил',
            'last_name': 'Петров',
            'age': 31,
            'email': 'mikhail@skillswap.local',
            'time_balance': 5,
            'telegram_contact': '@mikhail_biz',
            'bio': 'Финансовый аналитик и инвестор. Обучаю финансовому планированию, unit-экономике и подготовке инвесторских питч-деков.'
        }
    )
    mikhail.age = 31
    mikhail.set_password('password123')
    mikhail.save()

    anna, _ = User.objects.get_or_create(
        username='anna',
        defaults={
            'first_name': 'Анна',
            'last_name': 'Кузнецова',
            'age': 25,
            'email': 'anna@skillswap.local',
            'time_balance': 2,
            'telegram_contact': '@anna_smm',
            'bio': 'Копирайтер и контент-стратег. Обучаю академическому письму, копирайтингу и ведению профессиональных блогов.'
        }
    )
    anna.age = 25
    anna.set_password('password123')
    anna.save()

    # Категории
    cat_it, _ = Category.objects.get_or_create(name='IT и программирование', defaults={'icon': 'bi-code-slash'})
    cat_lang, _ = Category.objects.get_or_create(name='Иностранные языки', defaults={'icon': 'bi-translate'})
    cat_design, _ = Category.objects.get_or_create(name='Дизайн и UX/UI', defaults={'icon': 'bi-palette'})
    cat_science, _ = Category.objects.get_or_create(name='Академические науки', defaults={'icon': 'bi-mortarboard'})
    cat_biz, _ = Category.objects.get_or_create(name='Бизнес и финансы', defaults={'icon': 'bi-graph-up-arrow'})
    cat_creative, _ = Category.objects.get_or_create(name='Творчество и искусство', defaults={'icon': 'bi-music-note-beamed'})

    # Навыки
    py_skill, _ = Skill.objects.get_or_create(name='Python & Django Framework', defaults={'category': cat_it})
    js_skill, _ = Skill.objects.get_or_create(name='JavaScript & React', defaults={'category': cat_it})
    ds_skill, _ = Skill.objects.get_or_create(name='Data Science & SQL', defaults={'category': cat_it})
    docker_skill, _ = Skill.objects.get_or_create(name='Docker & DevOps', defaults={'category': cat_it})

    eng_skill, _ = Skill.objects.get_or_create(name='Разговорный Английский', defaults={'category': cat_lang})
    ger_skill, _ = Skill.objects.get_or_create(name='Немецкий язык', defaults={'category': cat_lang})

    figma_skill, _ = Skill.objects.get_or_create(name='Figma & Дизайн интерфейсов', defaults={'category': cat_design})
    three_d_skill, _ = Skill.objects.get_or_create(name='3D Моделирование в Blender', defaults={'category': cat_design})

    math_skill, _ = Skill.objects.get_or_create(name='Высшая математика & Матанализ', defaults={'category': cat_science})
    physics_skill, _ = Skill.objects.get_or_create(name='Основы физики', defaults={'category': cat_science})

    finance_skill, _ = Skill.objects.get_or_create(name='Финансовый анализ & Unit-экономика', defaults={'category': cat_biz})
    pitch_skill, _ = Skill.objects.get_or_create(name='Презентации & Питчинг', defaults={'category': cat_biz})

    copy_skill, _ = Skill.objects.get_or_create(name='Академический копирайтинг', defaults={'category': cat_creative})
    guitar_skill, _ = Skill.objects.get_or_create(name='Акустическая гитара', defaults={'category': cat_creative})

    # Публикации навыков с условиями бартера
    UserSkill.objects.update_or_create(
        user=alice, skill=py_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Django ORM, архитектура MTV, чистый код, атомарные транзакции и REST API.',
            'barter_wants': 'Разговорный английский B2 или Немецкий язык для начинающих'
        }
    )
    UserSkill.objects.update_or_create(
        user=alice, skill=docker_skill, skill_type='teach',
        defaults={
            'level': 'middle',
            'description': 'Контейнеризация веб-приложений, Docker Compose и развертывание на серверах.',
            'barter_wants': 'Дизайн интерфейсов в Figma или основы 3D в Blender'
        }
    )

    UserSkill.objects.update_or_create(
        user=bob, skill=eng_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Разговорная практика, подготовка к техническим и деловым интервью.',
            'barter_wants': 'Python & Django (основы создания веб-сайтов и бэкенда)'
        }
    )

    UserSkill.objects.update_or_create(
        user=elena, skill=figma_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Компоненты, автолейауты, дизайн-системы и интерактивные прототипы.',
            'barter_wants': 'JavaScript & верстка веб-страниц или основы SQL'
        }
    )

    UserSkill.objects.update_or_create(
        user=dmitry, skill=ds_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Python для анализа данных, Pandas, SQL запросы и машинное обучение.',
            'barter_wants': 'Акустическая гитара (аккорды и техника боя)'
        }
    )

    UserSkill.objects.update_or_create(
        user=victor, skill=math_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Линейная алгебра, математический анализ, дифференциальные уравнения.',
            'barter_wants': 'Python для вычислений или Английский язык для чтения научных статей'
        }
    )

    UserSkill.objects.update_or_create(
        user=sofia, skill=ger_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Немецкая грамматика, разговорная практика, подготовка к экзаменам TestDaF.',
            'barter_wants': 'Основы веб-дизайна в Figma или Уроки фотографии'
        }
    )

    UserSkill.objects.update_or_create(
        user=mikhail, skill=finance_skill, skill_type='teach',
        defaults={
            'level': 'advanced',
            'description': 'Финансовые модели в Excel, расчет unit-экономики, подготовка инвестиционных отчетов.',
            'barter_wants': 'SQL для начинающих или Основы маркетинга'
        }
    )

    UserSkill.objects.update_or_create(
        user=anna, skill=copy_skill, skill_type='teach',
        defaults={
            'level': 'middle',
            'description': 'Структура академических статей, деловая переписка, редакторское мастерство.',
            'barter_wants': 'Основы дизайна в Figma или Настройка таргетированной рекламы'
        }
    )

    # Завершенные уроки и положительные отзывы для ВСЕХ пользователей
    reviews_seed = [
        (bob, alice, py_skill, 5, 'Потрясающий преподаватель! Алиса за 1 час разложила по полочкам всё про select_related, prefetch_related и атомарные транзакции. Очень рекомендую!'),
        (elena, bob, eng_skill, 5, 'Боб — высококлассный преподаватель! Разговорный английский на высоте, помог отрепетировать презентацию для инвесторов без ошибок.'),
        (dmitry, elena, figma_skill, 5, 'Елена отлично объясняет дизайн-системы в Figma. Помогла спроектировать удобную UI-сетку и кликабельный прототип за 1 час.'),
        (victor, dmitry, ds_skill, 5, 'Дмитрий — настоящий мастер Data Science и SQL! Быстро научил писать сложные аналитические запросы и визуализировать данные.'),
        (sofia, victor, math_skill, 5, 'Виктор потрясающе объясняет дифференциальные уравнения и линейную алгебру. Высочайший научный уровень и понятный подход!'),
        (mikhail, sofia, ger_skill, 5, 'София — великолепный преподаватель немецкого языка! Грамматика разложена структурировано и наглядно. Большое спасибо!'),
        (anna, mikhail, finance_skill, 5, 'Михаил провел отличную сессию по финансовым моделям и unit-экономике. Все расчеты и формулы стали прозрачны и понятны.'),
        (alice, anna, copy_skill, 5, 'Анна научила уверенно выступать на публике, ставить дыхание и не бояться каверзных вопросов из зала. Ораторское мастерство на высоте!')
    ]

    for student_user, teacher_user, skill_obj, rating_num, comment_text in reviews_seed:
        ex, _ = ExchangeRequest.objects.get_or_create(
            student=student_user,
            teacher=teacher_user,
            skill=skill_obj,
            defaults={
                'status': 'completed',
                'message': f'Заявка на проведение академического занятия по «{skill_obj.name}».',
                'meeting_link': f'https://t.me/{teacher_user.telegram_contact.replace("@", "")}'
            }
        )
        if ex.status != 'completed':
            ex.status = 'completed'
            ex.save()

        Review.objects.get_or_create(
            exchange=ex,
            defaults={
                'rating': rating_num,
                'comment': comment_text
            }
        )

    print("Seeding completed successfully! 8 faculty members and glowing 5-star reviews populated for all users.")

if __name__ == '__main__':
    seed()
