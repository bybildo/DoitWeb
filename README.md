# Doit — Interactive Learning & Vocabulary Builder (Client-Side)

**Doit** is a modern, high-performance Single Page Application (SPA) for creating personalized flashcard decks, organizing study collections, and mastering any topic through interactive learning modes and spaced repetition. It serves as the frontend of a full-stack distributed platform.

---

## English

### Key Features

- **Lesson & Card Builder (`AddLessonPage`):** Create and edit lessons with drag-and-drop card reordering (`@dnd-kit`), image uploads, audio playback/preview, privacy/access settings, and built-in validation.
- **Rich Card Content:** Support for Markdown (`react-markdown`, `remark-gfm`, `remark-breaks`), LaTeX math formulas (`katex`, `remark-math`, `rehype-katex`), and syntax-highlighted code blocks (`rehype-highlight`).
- **Import & Export:** Import cards from **Text**, **Quizlet**, or generate them using **AI** (`GenerateFromAI`). Export lessons with custom formatting.
- **Interactive Learning Modes:**
  - **FSRS** (Free Spaced Repetition Scheduler) with customizable settings
  - **Flashcards**
  - **Choose Word** (Multiple choice)
  - **Writing Word**
  - **True or False**
  - **Match Pairs**
  - **Memory Game**
  - **Complete Sentence**
  - **Restore Order**
- **Collections, Folders & Search:** Organize lessons into collections and folders, favorite items, add tags/topics, and search across content.
- **Gamification & Analytics:** Study streaks, Word of the Day, achievements system, notifications, and visual user statistics powered by `recharts`.
- **Authentication & Profile:** Standard auth and **Google OAuth** (`@react-oauth/google`), plus account and FSRS settings.
- **Localization (i18n):** Instant switching between **English (`en`)** and **Ukrainian (`uk`)** via `react-i18next` with automatic browser language detection.

### Tech Stack

| Category | Technologies |
| --- | --- |
| **Core** | React 19, TypeScript 5.9, Vite 7 |
| **Styling & UI** | Tailwind CSS 4, `tailwindcss-animate`, Lucide React, React Icons, Floating UI, Lottie |
| **Routing** | React Router DOM 7 (nested layouts & teaching method routes) |
| **State & Data** | TanStack Query v5, Axios, React Context |
| **Rich Content** | `react-markdown`, `katex`, `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-highlight` |
| **Interactions & Charts** | `@dnd-kit`, `recharts`, `html-to-image`, `dayjs` |
| **Auth & i18n** | `@react-oauth/google`, `i18next`, `react-i18next` |
| **Dev Tools** | ESLint 9, `babel-plugin-react-compiler`, `vite-plugin-mkcert` (HTTPS) |

### Project Structure

```text
src/
├── api/          # Axios client, DTOs, and API modules (auth, lessons, collections, import, search, etc.)
├── app/          # App entry point and global styles
├── assets/       # Lottie animations and static assets
├── components/   # Reusable UI, layout, import, card, toolbar, and analytics components
├── config/       # Achievements and notification configs
├── constants/    # URL and length constants
├── contexts/     # Global, AddLesson, TeachingMethods, and FSRS contexts
├── domain/       # Validators and domain rules
├── hooks/        # TanStack Query hooks and custom UI/business hooks
├── layout/       # Page layout wrappers
├── locales/      # Translation files (en.json, uk.json)
├── pages/        # Main pages, Settings, and TeachingMetods pages
├── routes/       # AppRouter and TeachingMethodsRouter
├── services/     # Auth, Google OAuth, and language services
├── types/        # Shared TypeScript types
└── utils/        # Helpers (date, errors, images, shuffling, route mappers)
```

---

## Українська

**Doit** — це сучасний та високопродуктивний клієнтський додаток (SPA) для створення персоналізованих наборів карток, організації навчальних колекцій та ефективного вивчення різної інформації за допомогою інтерактивних режимів і інтервального повторення. Є фронтенд-частиною розподіленої Full-stack платформи.

### Ключовий функціонал

- **Конструктор уроків і карток (`AddLessonPage`):** Створення та редагування уроків із перетягуванням карток (`@dnd-kit`), завантаженням зображень, відтворенням/попереднім переглядом аудіо, налаштуваннями приватності/доступу та валідацією.
- **Розширений контент карток:** Підтримка Markdown (`react-markdown`, `remark-gfm`, `remark-breaks`), математичних формул LaTeX (`katex`, `remark-math`, `rehype-katex`) та підсвітки синтаксису коду (`rehype-highlight`).
- **Імпорт та експорт:** Імпорт карток із **тексту**, **Quizlet** або генерація за допомогою **ШІ** (`GenerateFromAI`). Експорт уроків.
- **Інтерактивні режими навчання:**
  - **FSRS** (інтервальне повторення) із гнучкими налаштуваннями
  - **Флешкартки** (Flashcards)
  - **Вибір слова** (Choose Word)
  - **Написання слова** (Writing Word)
  - **Правда чи неправда** (True or False)
  - **Знайди пару** (Match Pairs)
  - **Гра на пам'ять** (Memory Game)
  - **Доповни речення** (Complete Sentence)
  - **Віднови порядок** (Restore Order)
- **Колекції, папки та пошук:** Організація уроків у колекції та папки, додавання до обраного, теги/теми та швидкий пошук.
- **Гейміфікація та аналітика:** Серії днів навчання (streaks), слово дня, система досягнень, сповіщення та візуальна статистика користувача (`recharts`).
- **Автентифікація та профіль:** Стандартна авторизація та **Google OAuth** (`@react-oauth/google`), а також налаштування акаунта й параметрів FSRS.
- **Локалізація (i18n):** Миттєве перемикання між **англійською (`en`)** та **українською (`uk`)** мовами через `react-i18next` з автоматичним визначенням мови браузера.

### Технологічний стек

| Категорія | Технології |
| --- | --- |
| **База** | React 19, TypeScript 5.9, Vite 7 |
| **Стилізація та UI** | Tailwind CSS 4, `tailwindcss-animate`, Lucide React, React Icons, Floating UI, Lottie |
| **Маршрутизація** | React Router DOM 7 (вкладені layout-компоненти та маршрути методів навчання) |
| **Стан і дані** | TanStack Query v5, Axios, React Context |
| **Контент** | `react-markdown`, `katex`, `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-highlight` |
| **Інтерактив і графіки** | `@dnd-kit`, `recharts`, `html-to-image`, `dayjs` |
| **Авторизація та i18n** | `@react-oauth/google`, `i18next`, `react-i18next` |
| **Інструменти розробки** | ESLint 9, `babel-plugin-react-compiler`, `vite-plugin-mkcert` (HTTPS) |

### Структура проєкту

```text
src/
├── api/          # Axios-клієнт, DTO та API-модулі (auth, lessons, collections, import, search тощо)
├── app/          # Точка входу та глобальні стилі
├── assets/       # Lottie-анімації та статичні ресурси
├── components/   # Повторно використовувані UI, layout, імпорт, картки, тулбари та аналітика
├── config/       # Конфігурація досягнень і сповіщень
├── constants/    # Константи URL та обмежень довжини
├── contexts/     # Контексти Global, AddLesson, TeachingMethods та FSRS
├── domain/       # Валідатори та доменна логіка
├── hooks/        # Хуки TanStack Query та користувацькі хуки
├── layout/       # Обгортки макетів сторінок
├── locales/      # Файли перекладів (en.json, uk.json)
├── pages/        # Основні сторінки, налаштування та сторінки методів навчання (TeachingMetods)
├── routes/       # AppRouter і TeachingMethodsRouter
├── services/     # Сервіси авторизації, Google OAuth та мови інтерфейсу
├── types/        # Спільні типи TypeScript
└── utils/        # Утиліти (дати, помилки, зображення, перемішування, мапери маршрутів)
```