# Wheel of Life

Проект размещён в `wheel_of_year`. React + Vite — в `frontend/`, минимальный Node.js API — в `backend/`, входной nginx — в `proxy/`.

Продакшен: `learning-server` (5.35.82.245), каталог `/opt/wheel-of-life`, домен `wheel-of-year.parfenov-art.ru`. Docker Compose создаёт отдельную сеть: только `proxy` публикует порты 80 и 443 сервера, `frontend:8080` и `backend:3000` доступны исключительно внутри сети. Nginx отправляет `/api/` в backend, остальные запросы — во frontend; `GET /api/health` проверяет API. Реальной авторизации пока нет.

Публичный GitHub-репозиторий: `code-tamer3000/wheel-of-life`. Workflow при push в `main` собирает три Docker-образа и публикует их в GHCR с тегом SHA коммита. Сервер по SSH временно авторизуется в GHCR через ограниченный по времени `GITHUB_TOKEN`, скачивает образы и запускает Compose; временные учётные данные удаляются. Текущий тег сохраняется на сервере в `/opt/wheel-of-life/.env` как `IMAGE_TAG`. Сборка на сервере не выполняется. Отдельный SSH-ключ деплоя и секреты `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` настроены в GitHub. Не помещать ключи в репозиторий и не отключать проверку SSH host key.

DNS домена должен указывать на IP сервера. Сертификат Let's Encrypt хранится на сервере в `/opt/wheel-of-life/certbot/conf`, HTTP challenge — в `/opt/wheel-of-life/certbot/www`. Cron `/etc/cron.d/wheel-of-life` дважды в день запускает `/opt/wheel-of-life/renew-cert.sh`: Certbot проверяет продление, затем nginx перечитывает сертификат. Файлы сценария и cron хранятся в `deploy/`; при изменении их необходимо отдельно установить на сервер. У аккаунта Let's Encrypt нет email для уведомлений об истечении. Не изменять другие сервисы или общесерверный прокси без проверки портов и согласования.

Локальная разработка frontend: `cd frontend && npm ci && npm run dev`; проверка `npm run build`. Проверка конфигурации: `docker compose config`. Серверные команды: `cd /opt/wheel-of-life && docker compose ps` и `docker compose logs`.
