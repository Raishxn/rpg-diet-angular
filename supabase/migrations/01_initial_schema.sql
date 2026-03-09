-- 1. Create tables and set up Row Level Security (RLS)

-- Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger for creating profile automatically on auth.users insert (Optional but recommended)
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, is_admin)
  values (new.id, split_part(new.email, '@', 1) || '_' || substr(md5(random()::text), 1, 4), false);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Anamnese
CREATE TABLE anamnese (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  sexo TEXT, 
  idade INT, 
  peso FLOAT, 
  altura_cm FLOAT,
  nivel_atividade TEXT, 
  deficit_calorico FLOAT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE anamnese ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own anamnese." ON anamnese FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own anamnese." ON anamnese FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own anamnese." ON anamnese FOR UPDATE USING (auth.uid() = user_id);

-- Perfil RPG
CREATE TABLE perfil_rpg (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  xp_total INT DEFAULT 0, 
  level INT DEFAULT 1
);
ALTER TABLE perfil_rpg ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view ranking" ON perfil_rpg FOR SELECT USING (true);
CREATE POLICY "Users can insert own rpg profile" ON perfil_rpg FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own rpg profile" ON perfil_rpg FOR UPDATE USING (auth.uid() = user_id);

-- Atributos RPG
CREATE TABLE atributos_rpg (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  forca INT DEFAULT 0, 
  destreza INT DEFAULT 0,
  defesa INT DEFAULT 0, 
  resistencia INT DEFAULT 0, 
  velocidade INT DEFAULT 0
);
ALTER TABLE atributos_rpg ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view attributes" ON atributos_rpg FOR SELECT USING (true);
CREATE POLICY "Users can insert own attributes" ON atributos_rpg FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own attributes" ON atributos_rpg FOR UPDATE USING (auth.uid() = user_id);

-- Inventario Alimentos
CREATE TABLE inventario_alimentos (
  id SERIAL PRIMARY KEY,
  nome TEXT, 
  porcao_g FLOAT DEFAULT 100,
  kcal FLOAT, 
  proteinas FLOAT, 
  carbos FLOAT, 
  gorduras FLOAT,
  created_by UUID REFERENCES profiles(id)
);
ALTER TABLE inventario_alimentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view alimentos" ON inventario_alimentos FOR SELECT USING (true);
CREATE POLICY "Logged in users can insert alimentos" ON inventario_alimentos FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
-- Only admins or the creator should update/delete, but let's keep it simple for now as community driven
CREATE POLICY "Users can update own alimentos" ON inventario_alimentos FOR UPDATE USING (auth.uid() = created_by);

-- Consumo Diario
CREATE TABLE consumo_diario (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  refeicao TEXT, 
  nome_alimento TEXT, 
  quantidade_g FLOAT,
  kcal FLOAT, 
  proteinas FLOAT, 
  carbos FLOAT, 
  gorduras FLOAT,
  data_consumo DATE DEFAULT CURRENT_DATE
);
ALTER TABLE consumo_diario ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own consumo" ON consumo_diario FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own consumo" ON consumo_diario FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own consumo" ON consumo_diario FOR DELETE USING (auth.uid() = user_id);

-- Rotinas Treino
CREATE TABLE rotinas_treino (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  nome_rotina TEXT, 
  exercicios_lista TEXT
);
ALTER TABLE rotinas_treino ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own rotinas" ON rotinas_treino FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Log Treino
CREATE TABLE log_treino (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rotina TEXT, 
  exercicio TEXT, 
  categoria TEXT,
  peso_kg FLOAT, 
  repeticoes INT,
  data_treino DATE DEFAULT CURRENT_DATE
);
ALTER TABLE log_treino ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view logs for rankings" ON log_treino FOR SELECT USING (true);
CREATE POLICY "Users can insert own logs" ON log_treino FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Log Cardio
CREATE TABLE log_cardio (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  tipo TEXT, 
  tempo_min FLOAT, 
  distancia_km FLOAT,
  data_treino DATE DEFAULT CURRENT_DATE
);
ALTER TABLE log_cardio ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own cardio" ON log_cardio FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Consumo Agua
CREATE TABLE consumo_agua (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  quantidade_ml INT, 
  data_consumo DATE DEFAULT CURRENT_DATE
);
ALTER TABLE consumo_agua ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own water" ON consumo_agua FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Exercicios Base (Admin curated)
CREATE TABLE exercicios_base (
  id SERIAL PRIMARY KEY,
  nome TEXT UNIQUE NOT NULL, 
  categoria TEXT NOT NULL
);
ALTER TABLE exercicios_base ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view exercicios" ON exercicios_base FOR SELECT USING (true);
-- To add an admin check, you could do: USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
CREATE POLICY "Admins can insert exercicios" ON exercicios_base FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Amigos
CREATE TABLE amigos (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amigo_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  data_amizade DATE DEFAULT CURRENT_DATE,
  UNIQUE(user_id, amigo_id)
);
ALTER TABLE amigos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own friends or if they are the friend" ON amigos FOR SELECT USING (auth.uid() = user_id OR auth.uid() = amigo_id);
CREATE POLICY "Users can insert own friends" ON amigos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own friends" ON amigos FOR DELETE USING (auth.uid() = user_id);

-- Sessao Treino (Active Workout)
CREATE TABLE sessao_treino (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amigo_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  inicio TIMESTAMPTZ, 
  fim TIMESTAMPTZ,
  carga_total_kg FLOAT DEFAULT 0, 
  tempo_total_seg INT DEFAULT 0,
  finalizada BOOLEAN DEFAULT FALSE
);
ALTER TABLE sessao_treino ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own session" ON sessao_treino FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Exercicio Categorias
CREATE TABLE exercicio_categorias (
  id SERIAL PRIMARY KEY,
  rotina_id INT REFERENCES rotinas_treino(id) ON DELETE CASCADE,
  nome_exercicio TEXT, 
  categoria TEXT
);
ALTER TABLE exercicio_categorias ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own session categories" ON exercicio_categorias FOR ALL 
USING (EXISTS (SELECT 1 FROM rotinas_treino WHERE rotinas_treino.id = exercicio_categorias.rotina_id AND rotinas_treino.user_id = auth.uid()));

-- Insert some base exercises
INSERT INTO exercicios_base (nome, categoria) VALUES 
('Supino Reto', 'Peito'),
('Agachamento', 'Pernas'),
('Levantamento Terra', 'Costas'),
('Rosca Direta', 'Bíceps'),
('Tríceps Testa', 'Tríceps'),
('Desenvolvimento', 'Ombros');
