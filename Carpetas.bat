@echo off
REM Crear estructura de carpetas para proyecto Flask

::mkdir plantilla_flask
::cd plantilla_flask

mkdir templates
mkdir static
mkdir static\css
mkdir static\js

echo Se han creado las carpetas:
echo   plantilla_flask\
echo   ├── templates\
echo   └── static\
echo       ├── css\
echo       └── js\
pause
