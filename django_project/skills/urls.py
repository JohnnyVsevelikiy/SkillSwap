from django.urls import path
from . import views

app_name = 'skills'

urlpatterns = [
    path('', views.catalog_view, name='catalog'),
    path('skill/<int:skill_id>/', views.skill_detail_view, name='skill_detail'),
    path('add/', views.add_user_skill, name='add_user_skill'),
]
