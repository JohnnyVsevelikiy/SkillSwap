from django import forms
from .models import UserSkill

class UserSkillForm(forms.ModelForm):
    class Meta:
        model = UserSkill
        fields = ['skill', 'skill_type', 'level', 'description']
        widgets = {
            'skill': forms.Select(attrs={'class': 'form-select'}),
            'skill_type': forms.Select(attrs={'class': 'form-select'}),
            'level': forms.Select(attrs={'class': 'form-select'}),
            'description': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
                'placeholder': 'Уточните детали и специализацию...'
            }),
        }
