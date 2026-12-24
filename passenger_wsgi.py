# -*- coding: utf-8 -*-
import sys, os

# Путь к папке server, где лежит app.py
sys.path.append('/home/ваш_логин/ваш_домен/server')

# Путь к библиотекам (site-packages), куда установлен Flask
# Обычно это /home/ваш_логин/.local/lib/python3.x/site-packages
sys.path.append('/home/ваш_логин/.local/lib/python3.x/site-packages')

# Импортируем Flask-приложение как application
from app import app as application