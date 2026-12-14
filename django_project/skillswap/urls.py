from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('skills.urls', namespace='skills')),
    path('users/', include('users.urls', namespace='users')),
    path('exchanges/', include('exchanges.urls', namespace='exchanges')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

handler404 = 'users.views.custom_404_view'
handler500 = 'users.views.custom_500_view'
