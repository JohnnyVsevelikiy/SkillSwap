from django.urls import path
from . import views

app_name = 'exchanges'

urlpatterns = [
    # Задача 1: Алгоритм взаимного подбора (Smart Match / Бартер)
    path('matches/', views.smart_match_view, name='smart_match'),

    # Задача 2: Внутренний чат и диалоги
    path('dialogs/', views.dialog_list_view, name='dialog_list'),
    path('dialog/<int:user_id>/', views.dialog_view, name='dialog'),
    path('dialog/<int:user_id>/messages/', views.dialog_messages_partial, name='dialog_messages'),

    # Бронирование и управление сессиями Time Banking
    path('book/<int:teacher_id>/', views.book_exchange_view, name='book_exchange'),
    path('my/', views.my_exchanges_view, name='my_exchanges'),
    path('accept/<int:exchange_id>/', views.accept_exchange_view, name='accept_exchange'),
    path('complete/<int:exchange_id>/', views.complete_exchange_view, name='complete_exchange'),
    path('review/<int:exchange_id>/', views.add_review_view, name='add_review'),
]
