plantilla_flask/
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── css/style.css
    └── js/main.js
<img width="1336" height="465" alt="img" src="https://github.com/user-attachments/assets/f18199af-2b30-4fe2-b427-08163e61df09" />


pip install -r requirements.txt
python app.py
# → http://127.0.0.1:5000


## 📝 Sobre el Proyecto

**Plantilla Flask v2** es un entorno base de arquitectura modular diseñado para acelerar el despliegue de aplicaciones web, herramientas de automatización (RPA) y tableros de control (Dashboards). El enfoque principal de esta versión es ofrecer una interfaz estética, ligera y responsiva con una experiencia de usuario (UX) avanzada, sin la necesidad de sobrecargar el backend con frameworks pesados de JavaScript.

El proyecto destaca por su sistema de **personalización dinámica**, permitiendo la inyección y persistencia de variables de diseño en tiempo real directamente sobre el DOM.

### 🎯 Características Clave

* **Arquitectura Modular:** Estructura limpia en Flask que facilita la escalabilidad y la integración de nuevos módulos o endpoints de automatización.
* **UI/UX Cyberpunk-Minimalista:** Interfaz diseñada con tipografías modernas y rejillas de fondo dinámicas para una navegación inmersiva.
* **Temas Dinámicos y Persistentes:** Inyección de variables CSS (`Custom Properties`) coordinadas desde JavaScript para el cambio de paletas de colores en tiempo real.
* **Optimización y Control de Estilos:** Estructura de cascada avanzada para resolver conflictos de especificidad entre estilos inline y selectores del DOM.
* **Diseño 100% Responsivo:** Adaptabilidad fluida para pantallas móviles, tabletas y monitores de escritorio mediante CSS moderno (`clamp`, `grid` y `flexbox`).


Qué incluye:

Título grande con tipografía Syne, animación de anillos decorativos giratorios

4 botones (Inicio, Explorar, Configurar, Contacto) en grid responsivo — 2 columnas en desktop, 1 en móvil

Footer sticky con barra de información que se actualiza dinámicamente al hacer clic en cada botón: cambia el ícono, el mensaje, el color del dot y el borde de la barra según la acción seleccionada

Todo manejado desde main.js — eventos click, efecto ripple, animación de entrada escalonada, y actualización del footer con fade

Diseño responsivo con CSS Grid, clamp() para tamaños fluidos y media queries para móvil


Backend (app.py) — API REST completa:

GET/POST /api/theme/active → lee y guarda el tema activo en data/themes.json
GET/POST /api/theme/library → gestiona la biblioteca de temas guardados
DELETE /api/theme/library/<nombre> → elimina un tema
POST /api/theme/reset → restaura al tema default
El tema activo se inyecta en el HTML vía SSR (window.__ACTIVE_THEME__) para que no haya parpadeo al cargar

Panel de temas (◑ Temas) — desliza desde la derecha con 3 pestañas:

Editor — color picker + campo hex para cada variable CSS (--bg, --surface, --text, --accent, etc.), auto-guardado con debounce de 600ms
Biblioteca — guarda el tema actual con nombre, aplícalo con un clic, elimínalo con ✕
Imp / Exp — exporta como JSON (copiar o descargar .json), importa pegando JSON o cargando un archivo
