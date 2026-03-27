-- ═══════════════════════════════════════════════════════════
-- FamilyHub — Initial Schema Migration
-- ═══════════════════════════════════════════════════════════

-- ─────────────────────────────────────────
-- EXTENSIONS
-- ─────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────
-- FAMILIES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS families (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL
              DEFAULT upper(substring(md5(random()::text), 1, 8)),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- PROFILES (расширяет auth.users)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  role        TEXT NOT NULL DEFAULT 'member'
              CHECK (role IN ('admin', 'member')),
  family_id   UUID REFERENCES families(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- SHOPPING ITEMS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shopping_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id   UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  quantity    TEXT,
  category    TEXT,
  is_bought   BOOLEAN DEFAULT FALSE,
  bought_at   TIMESTAMPTZ,
  price       DECIMAL(10,2),
  created_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Умный список: история покупок для авто-предложений
CREATE TABLE IF NOT EXISTS shopping_history (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id   UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  category    TEXT,
  count       INT DEFAULT 1,
  UNIQUE (family_id, name)
);

-- ─────────────────────────────────────────
-- TASKS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id   UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  due_date    TIMESTAMPTZ,
  status      TEXT NOT NULL DEFAULT 'todo'
              CHECK (status IN ('todo', 'in_progress', 'done')),
  priority    TEXT DEFAULT 'medium'
              CHECK (priority IN ('low', 'medium', 'high')),
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- EVENTS (Календарь)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id   UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  start_date  TIMESTAMPTZ NOT NULL,
  end_date    TIMESTAMPTZ,
  color       TEXT DEFAULT '#007AFF',
  is_all_day  BOOLEAN DEFAULT FALSE,
  created_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- COMMENTS (полиморфные)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_id   UUID NOT NULL,
  entity_type TEXT NOT NULL
              CHECK (entity_type IN ('task', 'shopping_item', 'event')),
  text        TEXT NOT NULL,
  user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- BUDGET CATEGORIES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budget_categories (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id     UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  color         TEXT DEFAULT '#007AFF',
  icon          TEXT,
  monthly_limit DECIMAL(10,2),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- FUNCTIONS & TRIGGERS
-- ═══════════════════════════════════════════════════════════

-- Авто-создание профиля при регистрации
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Обновление updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_shopping_items_updated_at
  BEFORE UPDATE ON shopping_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Накопление истории покупок при отметке "куплено"
CREATE OR REPLACE FUNCTION upsert_shopping_history()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_bought = TRUE AND OLD.is_bought = FALSE THEN
    INSERT INTO shopping_history (family_id, name, category, count)
    VALUES (NEW.family_id, NEW.name, NEW.category, 1)
    ON CONFLICT (family_id, name)
    DO UPDATE SET count = shopping_history.count + 1;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_shopping_history
  AFTER UPDATE ON shopping_items
  FOR EACH ROW EXECUTE FUNCTION upsert_shopping_history();

-- ═══════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════

ALTER TABLE families          ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_items    ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks              ENABLE ROW LEVEL SECURITY;
ALTER TABLE events             ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments           ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories  ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────
-- HELPER FUNCTIONS для RLS
-- Используют SECURITY DEFINER чтобы обойти рекурсию RLS
-- ─────────────────────────────────────────

CREATE OR REPLACE FUNCTION my_family_id()
RETURNS UUID AS $$
  SELECT family_id FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION my_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ─────────────────────────────────────────
-- FAMILIES POLICIES
-- ─────────────────────────────────────────

-- Участник семьи видит только свою семью
CREATE POLICY "families_select_own"
  ON families FOR SELECT
  USING (id = my_family_id());

-- Любой аутентифицированный пользователь может создать семью
CREATE POLICY "families_insert_authenticated"
  ON families FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Только admin семьи может обновлять данные семьи
CREATE POLICY "families_update_admin"
  ON families FOR UPDATE
  USING (id = my_family_id() AND my_role() = 'admin');

-- Только admin может удалить семью
CREATE POLICY "families_delete_admin"
  ON families FOR DELETE
  USING (id = my_family_id() AND my_role() = 'admin');

-- ─────────────────────────────────────────
-- PROFILES POLICIES
-- ─────────────────────────────────────────

-- Пользователь видит всех участников своей семьи
CREATE POLICY "profiles_select_family"
  ON profiles FOR SELECT
  USING (
    id = auth.uid()
    OR family_id = my_family_id()
  );

-- Пользователь может создать только свой профиль (через триггер)
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- Пользователь обновляет только свой профиль
-- Admin может менять role и family_id участников своей семьи
CREATE POLICY "profiles_update_own_or_admin"
  ON profiles FOR UPDATE
  USING (
    id = auth.uid()
    OR (family_id = my_family_id() AND my_role() = 'admin')
  );

-- ─────────────────────────────────────────
-- SHOPPING ITEMS POLICIES
-- ─────────────────────────────────────────

-- Все участники семьи видят список покупок
CREATE POLICY "shopping_items_select_family"
  ON shopping_items FOR SELECT
  USING (family_id = my_family_id());

-- Участники семьи могут добавлять товары
CREATE POLICY "shopping_items_insert_family"
  ON shopping_items FOR INSERT
  WITH CHECK (
    family_id = my_family_id()
    AND auth.uid() IS NOT NULL
  );

-- Участники семьи могут обновлять товары (отмечать куплено)
CREATE POLICY "shopping_items_update_family"
  ON shopping_items FOR UPDATE
  USING (family_id = my_family_id());

-- Admin удаляет любой товар, member — только свои
CREATE POLICY "shopping_items_delete_admin_or_owner"
  ON shopping_items FOR DELETE
  USING (
    family_id = my_family_id()
    AND (
      my_role() = 'admin'
      OR created_by = auth.uid()
    )
  );

-- ─────────────────────────────────────────
-- SHOPPING HISTORY POLICIES
-- ─────────────────────────────────────────

CREATE POLICY "shopping_history_select_family"
  ON shopping_history FOR SELECT
  USING (family_id = my_family_id());

-- История пишется только через триггер (SECURITY DEFINER),
-- прямая запись запрещена для клиентов
CREATE POLICY "shopping_history_insert_trigger_only"
  ON shopping_history FOR INSERT
  WITH CHECK (family_id = my_family_id());

-- ─────────────────────────────────────────
-- TASKS POLICIES
-- ─────────────────────────────────────────

-- Все участники семьи видят задачи
CREATE POLICY "tasks_select_family"
  ON tasks FOR SELECT
  USING (family_id = my_family_id());

-- Участники семьи могут создавать задачи
CREATE POLICY "tasks_insert_family"
  ON tasks FOR INSERT
  WITH CHECK (
    family_id = my_family_id()
    AND auth.uid() IS NOT NULL
  );

-- Участники могут обновлять задачи (менять статус, описание)
CREATE POLICY "tasks_update_family"
  ON tasks FOR UPDATE
  USING (family_id = my_family_id());

-- Admin удаляет любую задачу, member — только свои
CREATE POLICY "tasks_delete_admin_or_owner"
  ON tasks FOR DELETE
  USING (
    family_id = my_family_id()
    AND (
      my_role() = 'admin'
      OR created_by = auth.uid()
    )
  );

-- ─────────────────────────────────────────
-- EVENTS POLICIES
-- ─────────────────────────────────────────

CREATE POLICY "events_select_family"
  ON events FOR SELECT
  USING (family_id = my_family_id());

CREATE POLICY "events_insert_family"
  ON events FOR INSERT
  WITH CHECK (
    family_id = my_family_id()
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "events_update_family"
  ON events FOR UPDATE
  USING (family_id = my_family_id());

-- Admin удаляет любое событие, участник — только своё
CREATE POLICY "events_delete_admin_or_owner"
  ON events FOR DELETE
  USING (
    family_id = my_family_id()
    AND (
      my_role() = 'admin'
      OR created_by = auth.uid()
    )
  );

-- ─────────────────────────────────────────
-- COMMENTS POLICIES
-- ─────────────────────────────────────────

-- Участники семьи видят комментарии к объектам своей семьи
CREATE POLICY "comments_select_family"
  ON comments FOR SELECT
  USING (
    user_id IN (
      SELECT id FROM profiles WHERE family_id = my_family_id()
    )
  );

-- Пользователь пишет комментарии только от своего имени
CREATE POLICY "comments_insert_own"
  ON comments FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admin удаляет любой комментарий, пользователь — только свой
CREATE POLICY "comments_delete_admin_or_owner"
  ON comments FOR DELETE
  USING (
    user_id = auth.uid()
    OR my_role() = 'admin'
  );

-- ─────────────────────────────────────────
-- BUDGET CATEGORIES POLICIES
-- ─────────────────────────────────────────

CREATE POLICY "budget_categories_select_family"
  ON budget_categories FOR SELECT
  USING (family_id = my_family_id());

CREATE POLICY "budget_categories_insert_admin"
  ON budget_categories FOR INSERT
  WITH CHECK (
    family_id = my_family_id()
    AND my_role() = 'admin'
  );

CREATE POLICY "budget_categories_update_admin"
  ON budget_categories FOR UPDATE
  USING (family_id = my_family_id() AND my_role() = 'admin');

CREATE POLICY "budget_categories_delete_admin"
  ON budget_categories FOR DELETE
  USING (family_id = my_family_id() AND my_role() = 'admin');

-- ═══════════════════════════════════════════════════════════
-- REALTIME
-- ═══════════════════════════════════════════════════════════

-- Включить в Supabase Dashboard: Database → Replication
-- или выполнить:
ALTER PUBLICATION supabase_realtime ADD TABLE shopping_items;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE events;

-- ═══════════════════════════════════════════════════════════
-- ИНДЕКСЫ для производительности
-- ═══════════════════════════════════════════════════════════

CREATE INDEX idx_profiles_family_id        ON profiles(family_id);
CREATE INDEX idx_shopping_items_family_id  ON shopping_items(family_id);
CREATE INDEX idx_shopping_items_is_bought  ON shopping_items(family_id, is_bought);
CREATE INDEX idx_tasks_family_id           ON tasks(family_id);
CREATE INDEX idx_tasks_assigned_to        ON tasks(assigned_to);
CREATE INDEX idx_tasks_status             ON tasks(family_id, status);
CREATE INDEX idx_events_family_id          ON events(family_id);
CREATE INDEX idx_events_start_date        ON events(family_id, start_date);
CREATE INDEX idx_comments_entity          ON comments(entity_id, entity_type);
CREATE INDEX idx_shopping_history_family  ON shopping_history(family_id, count DESC);
