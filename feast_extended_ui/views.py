from django.shortcuts import render

def index(request):
    return render(request, 'feast_extended_ui/index.html')
