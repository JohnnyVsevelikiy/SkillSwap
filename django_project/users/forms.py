from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm
from skills.models import UserSkill, Skill

User = get_user_model()


class CustomUserCreationForm(UserCreationForm):
    first_name = forms.CharField(
        required=True,
        label="Имя",
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Иван'})
    )
    last_name = forms.CharField(
        required=True,
        label="Фамилия",
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Иванов'})
    )
    age = forms.IntegerField(
        required=False,
        label="Возраст (лет)",
        widget=forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '25'})
    )
    telegram_contact = forms.CharField(
        max_length=100,
        required=False,
        label="Telegram (@username)",
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': '@username'})
    )
    bio = forms.CharField(
        required=False,
        label="О себе",
        widget=forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Расскажите о ваших навыках и опыте...'})
    )

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ('username', 'email', 'first_name', 'last_name', 'age', 'telegram_contact', 'bio')

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            if 'class' not in field.widget.attrs:
                field.widget.attrs['class'] = 'form-control'


class UserProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'age', 'email', 'telegram_contact', 'bio', 'avatar']
        widgets = {
            'first_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Имя'}),
            'last_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Фамилия'}),
            'age': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '25'}),
            'email': forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'email@example.com'}),
            'telegram_contact': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '@username'}),
            'bio': forms.Textarea(attrs={'class': 'form-control', 'rows': 4, 'placeholder': 'Опишите ваш опыт, подход к обучению...'}),
            'avatar': forms.FileInput(attrs={'class': 'form-control'}),
        }


class AddUserSkillForm(forms.ModelForm):
    class Meta:
        model = UserSkill
        fields = ['skill', 'skill_type', 'level', 'description', 'barter_wants']
        widgets = {
            'skill': forms.Select(attrs={'class': 'form-select'}),
            'skill_type': forms.Select(attrs={'class': 'form-select'}),
            'level': forms.Select(attrs={'class': 'form-select'}),
            'description': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 2,
                'placeholder': 'Уточните программу курса (например: Django ORM, чистый JS, асинхронный Python)'
            }),
            'barter_wants': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'На что готовы обменять (например: Разговорный английский B2, Figma или SQL)'
            }),
        }
