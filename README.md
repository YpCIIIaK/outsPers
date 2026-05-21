# LeadHunter — AI аутрич платформа

Веб-приложение для холодного аутрича с AI-генерацией персональных сообщений. Пиши письма как человек, а не как спамер.

## 🚀 Быстрый старт

### 1. Получи OpenRouter ключ

1. Зарегистрируйся на **https://openrouter.ai**
2. Создай API ключ в **https://openrouter.ai/keys**
3. Пополни баланс на $5 в **https://openrouter.ai/credits**

### 2. Создай свой Supabase проект

1. Иди на **https://supabase.com** → Create New Project
2. Скопируй **Project URL** и **anon public key** из Settings → API
3. В SQL Editor выполни SQL из раздела [Database Setup](#database-setup) ниже

### 3. Добавь переменные окружения

Скопируй `.env.example` → `.env.local`:

```bash
cp .env.example .env.local
```

Заполни в `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL` — твой URL Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — твой anon key

### 4. Установи зависимости и запусти

```bash
pnpm install
pnpm dev
```

Открой `http://localhost:3000`

---

## 📊 Database Setup

В Supabase Dashboard → **SQL Editor** выполни:

```sql
-- profiles: per-user settings (API keys, sender info)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  sender_name text,
  sender_company text,
  sender_role text,
  sender_value_prop text,
  openrouter_api_key text,
  preferred_model text default 'openai/gpt-4o-mini',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- auto create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- campaigns
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  goal text,
  tone text default 'professional',
  created_at timestamptz default now()
);

alter table public.campaigns enable row level security;

create policy "campaigns_select_own" on public.campaigns for select using (auth.uid() = user_id);
create policy "campaigns_insert_own" on public.campaigns for insert with check (auth.uid() = user_id);
create policy "campaigns_update_own" on public.campaigns for update using (auth.uid() = user_id);
create policy "campaigns_delete_own" on public.campaigns for delete using (auth.uid() = user_id);

-- leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  full_name text,
  email text,
  company text,
  role text,
  website text,
  linkedin text,
  enrichment jsonb,
  status text not null default 'new',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists leads_user_id_idx on public.leads(user_id);
create index if not exists leads_status_idx on public.leads(status);
create index if not exists leads_campaign_idx on public.leads(campaign_id);

alter table public.leads enable row level security;

create policy "leads_select_own" on public.leads for select using (auth.uid() = user_id);
create policy "leads_insert_own" on public.leads for insert with check (auth.uid() = user_id);
create policy "leads_update_own" on public.leads for update using (auth.uid() = user_id);
create policy "leads_delete_own" on public.leads for delete using (auth.uid() = user_id);

-- messages (AI drafts and sent records)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  subject text,
  body text not null,
  model text,
  status text not null default 'draft',
  created_at timestamptz default now()
);

create index if not exists messages_user_id_idx on public.messages(user_id);
create index if not exists messages_lead_idx on public.messages(lead_id);

alter table public.messages enable row level security;

create policy "messages_select_own" on public.messages for select using (auth.uid() = user_id);
create policy "messages_insert_own" on public.messages for insert with check (auth.uid() = user_id);
create policy "messages_update_own" on public.messages for update using (auth.uid() = user_id);
create policy "messages_delete_own" on public.messages for delete using (auth.uid() = user_id);
```

---

## 🔧 Как пользоваться

### Регистрация
1. Жми **Sign Up**, вводи email + пароль
2. Подтверди email (письмо придёт на почту)
3. Логинься

### Settings
Обязательно заполни:
- **OpenRouter API Key** — твой `sk-or-v1-...`
- **Sender Name** — твоё имя
- **Sender Company** — твоя компания
- **Sender Role** — твоя должность
- **Value Proposition** — что ты предлагаешь (самое важное!)

### Leads
- **Add Lead** — добавь контакт вручную
- **Import CSV** — массовый импорт. CSV формат:
  ```
  full_name,email,company,role,website,linkedin
  John Smith,john@acme.com,Acme Inc,CEO,https://acme.com,
  ```

### Enrich
Кликни на лида → **Enrich from Website** — AI парсит сайт компании и извлекает контекст для персонализации.

### Generate
После обогащения нажми **Generate Message** → выбери модель → AI напишет персональное письмо. Отредактируй и сохрани как **Draft** или сразу **Approve**.

### Messages
В левом меню **Messages** — все сгенерированные письма, отфильтруй по статусу (draft, approved, sent).

---

## 🤖 Рекомендуемые модели

| Задача | Модель | Цена |
|---|---|---|
| Быстрый драфт | `openai/gpt-4o-mini` | $0.15/1M токенов |
| Качество | `anthropic/claude-sonnet-4.5` | $3/1M токенов |
| Бесплатно (медленно) | `deepseek/deepseek-chat-v3:free` | $0 |

Полный список: https://openrouter.ai/models

---

## 🔌 Интеграции (следующий этап)

### n8n для автоотправки
1. Установи n8n: `docker run -p 5678:5678 n8nio/n8n`
2. Создай workflow:
   - Schedule каждые 10 минут
   - Supabase: Get `messages` где `status = approved`
   - Gmail: Send Email
   - Supabase: Update status → `sent`

### Apollo/Hunter для обогащения
Создай workflow в n8n:
- HTTP запрос к Hunter.io / Apollo API
- Результат сохрани в `leads.enrichment`

---

## 📁 Структура проекта

```
app/
  auth/                    # Auth pages (login, signup)
  api/
    generate-message/      # AI генерация через OpenRouter
    enrich/               # Парсинг и обогащение сайта
  dashboard/
    leads/                # Управление лидами
    campaigns/            # Кампании
    messages/             # История сообщений
    settings/             # Профиль и API ключи
components/
  dashboard/
    lead-detail.tsx       # Детальная страница лида
    leads-table.tsx       # Таблица лидов
    add-lead-dialog.tsx   # Модалка добавления
lib/
  supabase/
    client.ts             # Supabase client (browser)
    server.ts             # Supabase client (server)
    proxy.ts              # Session proxy для middleware
```

---

## 🚨 Troubleshooting

| Ошибка | Решение |
|---|---|
| RLS policy error | Email не подтверждён. Проверь почту и нажми ссылку. |
| API key not set | Settings → вставь OpenRouter ключ → Save |
| Generate возвращает ошибку | Проверь баланс на openrouter.ai/credits |
| Enrich не работает | Сайт может блокировать боты. Попробуй вручную заполнить поле. |
| Auth redirect loop | В Supabase → Auth Settings → добавь `http://localhost:3000/auth/callback` |

---

## 📝 Environment Variables

```bash
# Обязательные
NEXT_PUBLIC_SUPABASE_URL=        # URL твоего Supabase проекта
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # anon key из Supabase

# Опционально (если хочешь делиться ключом)
OPENROUTER_API_KEY=              # Общий ключ вместо per-user
HUNTER_API_KEY=                  # Для n8n
APOLLO_API_KEY=                  # Для n8n
```

---

## 🎯 Roadmap

- [ ] Канбан-доска для лидов
- [ ] A/B тесты моделей
- [ ] Analytics (open rate, reply rate)
- [ ] Шаблоны для кампаний
- [ ] Вебхук для n8n (авто-отправка при approve)
- [ ] Интеграция с LinkedIn
- [ ] Slack уведомления при ответах

---

## 💬 Support

Если что-то не работает:
1. Проверь Supabase Dashboard → Logs
2. Открой DevTools (F12) → Console
3. Проверь переменные окружения (Settings → Vars в v0)

---

**Made with ❤️ for B2B outreach**
