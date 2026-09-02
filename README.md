# Итоговый проект курса `DevOps-инженер с нуля`. Нетология. Репозиторий приложения

**Студент:** Новоселов Виктор Иванович

**Группа:** FOPSJ-45

## Оглавление

- [Описание](#описание)
- [Структура](#структура)
- [CI/CD](#cicd-github-actions)
    - [Build](#этап-build)
    - [Deploy](#этап-deploy)
    - [Зависимости](#зависимости)


## Описание

Данный репозиторий содержит исходный код веб-приложения дипломного проекта и конфигурацию CI/CD.

Приложение представляет собой статический сайт, который запускается в Docker-контейнере на базе Nginx.

Для автоматизации сборки и развертывания используется GitHub Actions.

Docker-образы приложения сохраняются в Yandex Container Registry, после чего новая версия приложения автоматически разворачивается на виртуальной машине в Yandex Cloud.

Облачная инфраструктура, включая виртуальную машину, сеть, Container Registry и сервисные аккаунты, создаётся в отдельном инфраструктурном репозитории с помощью Terraform и Ansible.

> [!WARNING]
> Сначала должна быть поднята инфраструктура из репозитория [dohuyanevezuch/netology-diplom-inf](https://github.com/dohuyanevezuch/netology-diplom-inf)

## Структура

```
netology-diplom-app/ 
|-- .github/ 
|   |-- workflows/ 
|       |-- build.yml 
| 
|-- html/ 
|   |-- css/ 
|   |-- img/
|   |-- js/ 
|   |-- index.html 
| 
|-- .dockerignore 
|-- Dockerfile
```

Основные элементы:

- `html/` - исходные файлы веб-приложения
- `Dockerfile` - описание Docker-образа приложения
- `.dockerignore` - файлы, исключаемые из Docker build
- `.github/workflows/build.yml` - GitHub Actions workflow для сборки и автоматического развертывания приложения


## CI/CD (Github Actions)

Workflow запускается автоматически при выполнении push в main ветку

```
Push -> build -> Docker image -> Yandex Container Registry -> deploy -> ssh VM -> docker pull -> docker run
```

### Этап Build

Job build выполняется на GitHub Runner `ubuntu-latest`

В процессе выполняются следующие действия:

1. Получение исходного кода репозитория.
2. Установка Yandex Cloud CLI.
3. Авторизация в Yandex Cloud от имени сервисного аккаунта github-actions-sa.
4. Настройка Docker для работы с Yandex Container Registry.
5. Сборка Docker-образа.
6. Отправка Docker-образа в Container Registry.

При сборке создаются два тега Docker-образа:

- netology-diplom-app:<github_sha>
- netology-diplom-app:latest

Тег с `SHA` commit позволяет определить конкретную версию исходного кода, из которой был собран образ.

Тег `latest` используется при автоматическом развертывании последней версии приложения

### Этап Deploy

Job deploy запускается только после успешного завершения `build`

Для подключения к виртуальной машине используется SSH.

После подключения GitHub Actions выполняет следующие действия:

1. Получает IAM-токен сервисного аккаунта виртуальной машины через Metadata Service
2. Выполняет авторизацию Docker в Yandex Container Registry
3. Загружает актуальный образ `netology-diplom-app:latest`
4. Останавливает предыдущую версию контейнера, если она существует
5. Удаляет старый контейнер
6. Запускает новый контейнер

Контейнер запускается с параметрами:

```bash
--restart unless-stopped
-p 80:80

```

Это обеспечивает автоматический запуск контейнера после перезагрузки Docker или виртуальной машины.

### Зависимости

Для работы workflow необходимо добавить Secrets в репозитории приложения

| Секрет | Назначение |
|--- | --- |
| `YC_REGISTRY_ID` | id Yandex container registry |
| `YC_SA_KEY_JSON` | Ключ сервисного аккаунта github actions |
| `VM_HOST` | ip виртуальной машины |
| `VM_USER` | пользователь для подключения к ВМ (по стандарту ubuntu) |
| `VM_SSH_PRIVATE_KEY` | Приватный ключ ssh для подключения к ВМ |

> Более подробная инструкция по получению каждого значения описана в инфраструктурном репозитории в разделе [Воспроизведение работы](https://github.com/dohuyanevezuch/netology-diplom-inf#%D0%B2%D0%BE%D1%81%D0%BF%D1%80%D0%BE%D0%B8%D0%B7%D0%B2%D0%B5%D0%B4%D0%B5%D0%BD%D0%B8%D0%B5-%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82%D0%B0)


