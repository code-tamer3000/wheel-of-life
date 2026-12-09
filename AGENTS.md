# Wheel of Life

Проект размещён в `wheel_of_year`. React + Vite — в `frontend/`, минимальный Node.js API — в `backend/`, входной nginx — в `proxy/`.

Продакшен: `learning-server` (5.35.82.245), каталог `/opt/wheel-of-life`, домен `wheel-of-year.parfenov-art.ru`. Docker Compose создаёт отдельную сеть: только `proxy` публикует порт 80 сервера, `frontend:8080` и `backend:3000` доступны исключительно внутри сети. Nginx отправляет `/api/` в backend, остальные запросы — во frontend; `GET /api/health` проверяет API. Реальной авторизации пока нет.

Публичный GitHub-репозиторий: `code-tamer3000/wheel-of-life`. Workflow при push в `main` собирает три Docker-образа на GitHub runner, передаёт их по SSH на сервер через `docker save/load`, затем запускает Compose. Registry и сборка на сервере не нужны. Отдельный SSH-ключ деплоя и секреты `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` настроены в GitHub. Не помещать ключи в репозиторий и не отключать проверку SSH host key. Первый запуск выполнен локально собранными образами.

DNS домена должен указывать на IP сервера. Сейчас проект настроен на HTTP: перед включением HTTPS необходимо проверить DNS, выпустить сертификат и отдельно настроить TLS и продление; не утверждать, что HTTPS работает без проверки. Не изменять другие сервисы или общесерверный прокси без проверки портов и согласования.

Локальная разработка frontend: `cd frontend && npm ci && npm run dev`; проверка `npm run build`. Проверка конфигурации: `docker compose config`. Серверные команды: `cd /opt/wheel-of-life && docker compose ps` и `docker compose logs`.
