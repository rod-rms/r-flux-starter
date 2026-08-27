
-- ENUMS
CREATE TYPE public.nivel_confianca AS ENUM ('alta','media','baixa');
CREATE TYPE public.status_validacao_elemento AS ENUM ('gerado_pela_ia','em_revisao','duvida_pendente','ajustado_pelo_analista','enviado_para_validacao','validado_pela_area','ajuste_solicitado','aprovado','rejeitado','nao_aplicavel');
CREATE TYPE public.status_projeto AS ENUM ('nao_iniciado','coleta_de_informacoes','em_transcricao','em_analise_pela_ia','fluxo_preliminar_gerado','em_revisao','aguardando_esclarecimentos','em_validacao','ajustes_solicitados','aprovado','publicado','arquivado');
CREATE TYPE public.tipo_participante AS ENUM ('area','papel','sistema','externo');
CREATE TYPE public.tipo_elemento AS ENUM ('atividade','gateway','evento');
CREATE TYPE public.tipo_atividade AS ENUM ('tarefa_usuario','tarefa_manual','tarefa_servico','tarefa_generica');
CREATE TYPE public.tipo_gateway AS ENUM ('exclusivo','paralelo');
CREATE TYPE public.tipo_evento AS ENUM ('inicio','fim','intermediario_mensagem','intermediario_timer');
CREATE TYPE public.categoria_artefato AS ENUM ('procedimento','instrucao_trabalho','politica','formulario','checklist','modelo_email','planilha','relatorio','evidencia','print_sistema','video','link','dashboard','indicador','legislacao','contrato','manual','documento_entrada','documento_saida','arquivo_apoio');
CREATE TYPE public.classificacao_artefato AS ENUM ('entrada','saida','evidencia','referencia');
CREATE TYPE public.status_artefato AS ENUM ('ativo','desatualizado','obrigatorio_pendente');
CREATE TYPE public.status_pergunta AS ENUM ('aberta','atribuida','respondida','aplicada_ao_fluxo','nao_aplicavel','pendente_de_validacao');
CREATE TYPE public.tipo_aviso AS ENUM ('erro','alerta','sugestao','informacao');
CREATE TYPE public.acao_validacao AS ENUM ('comentario','validacao','ajuste_solicitado','aprovacao','rejeicao');

-- TIMESTAMP TRIGGER FN
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROJETOS
CREATE TABLE public.projetos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  nome text NOT NULL,
  organizacao text NOT NULL DEFAULT '',
  area_mapeada text NOT NULL DEFAULT '',
  nome_processo text NOT NULL DEFAULT '',
  macroprocesso text,
  dono_do_processo text NOT NULL DEFAULT '',
  analista_responsavel text NOT NULL DEFAULT '',
  participantes_reuniao text[] NOT NULL DEFAULT '{}',
  objetivo_mapeamento text NOT NULL DEFAULT '',
  escopo text NOT NULL DEFAULT '',
  premissas text,
  data_inicio date,
  previsao_conclusao date,
  status public.status_projeto NOT NULL DEFAULT 'nao_iniciado',
  progresso integer NOT NULL DEFAULT 0,
  relatorio_qualidade jsonb,
  contexto_processo jsonb,
  oportunidades_melhoria jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projetos TO authenticated;
GRANT ALL ON public.projetos TO service_role;
ALTER TABLE public.projetos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuarios gerenciam seus projetos" ON public.projetos FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_projetos_updated BEFORE UPDATE ON public.projetos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ACCESS HELPER
CREATE OR REPLACE FUNCTION public.has_project_access(_projeto_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.projetos p WHERE p.id = _projeto_id AND p.user_id = auth.uid());
$$;

-- POOLS
CREATE TABLE public.pools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  nome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- TRANSCRICOES
CREATE TABLE public.transcricoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  nome_reuniao text NOT NULL DEFAULT '',
  data date,
  participantes text[] NOT NULL DEFAULT '{}',
  texto text NOT NULL DEFAULT '',
  segmentos jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- DOCUMENTOS
CREATE TABLE public.documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  nome text NOT NULL,
  tipo text NOT NULL DEFAULT '',
  descricao text,
  caminho_arquivo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- PARTICIPANTES
CREATE TABLE public.participantes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  pool_id uuid REFERENCES public.pools(id) ON DELETE SET NULL,
  nome text NOT NULL,
  tipo public.tipo_participante NOT NULL DEFAULT 'papel',
  confirmado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ELEMENTOS
CREATE TABLE public.elementos_processo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  tipo public.tipo_elemento NOT NULL,
  pool_id uuid REFERENCES public.pools(id) ON DELETE SET NULL,
  lane_id text,
  x numeric NOT NULL DEFAULT 0,
  y numeric NOT NULL DEFAULT 0,
  confianca public.nivel_confianca NOT NULL DEFAULT 'media',
  status public.status_validacao_elemento NOT NULL DEFAULT 'gerado_pela_ia',
  fontes jsonb NOT NULL DEFAULT '[]'::jsonb,
  comentarios jsonb NOT NULL DEFAULT '[]'::jsonb,
  nome text,
  descricao text,
  tipo_atividade public.tipo_atividade,
  responsavel_papel text,
  responsavel_area text,
  sistema_utilizado text,
  entrada text,
  saida text,
  regra_negocio text,
  frequencia text,
  prazo text,
  tempo_estimado text,
  excecao text,
  risco text,
  controle text,
  indicador text,
  artefatos_vinculados jsonb NOT NULL DEFAULT '[]'::jsonb,
  pergunta text,
  tipo_gateway public.tipo_gateway,
  responsavel_decisao text,
  regra_aplicada text,
  tipo_evento public.tipo_evento,
  gatilho text,
  condicao text,
  mensagem text,
  resultado_esperado text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- FLUXOS
CREATE TABLE public.fluxos_sequencia (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  origem_id uuid REFERENCES public.elementos_processo(id) ON DELETE CASCADE,
  destino_id uuid REFERENCES public.elementos_processo(id) ON DELETE CASCADE,
  rotulo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.fluxos_mensagem (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  origem_id uuid REFERENCES public.elementos_processo(id) ON DELETE CASCADE,
  destino_id uuid REFERENCES public.elementos_processo(id) ON DELETE CASCADE,
  rotulo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ARTEFATOS
CREATE TABLE public.artefatos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  nome text NOT NULL,
  descricao text,
  categoria public.categoria_artefato NOT NULL DEFAULT 'arquivo_apoio',
  classificacao public.classificacao_artefato NOT NULL DEFAULT 'referencia',
  origem_url_ou_arquivo text,
  versao text,
  responsavel text,
  status public.status_artefato NOT NULL DEFAULT 'ativo',
  elementos_vinculados jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- PERGUNTAS IA
CREATE TABLE public.perguntas_ia (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  elemento_id uuid REFERENCES public.elementos_processo(id) ON DELETE SET NULL,
  elemento_nome text,
  pergunta text NOT NULL,
  fonte_trecho text,
  atribuido_para text,
  status public.status_pergunta NOT NULL DEFAULT 'aberta',
  resposta text,
  respondido_por text,
  respondido_em timestamptz,
  sugestao_aplicacao text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- AVISOS
CREATE TABLE public.avisos_validacao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  tipo public.tipo_aviso NOT NULL DEFAULT 'informacao',
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  elemento_id uuid REFERENCES public.elementos_processo(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- VERSOES
CREATE TABLE public.versoes_processo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  numero integer NOT NULL DEFAULT 1,
  data timestamptz NOT NULL DEFAULT now(),
  autor text NOT NULL DEFAULT '',
  resumo_mudanca text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT '',
  oficial boolean NOT NULL DEFAULT false,
  resumo_quantitativo jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- HISTORICO
CREATE TABLE public.historico_validacao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id uuid NOT NULL REFERENCES public.projetos(id) ON DELETE CASCADE,
  data timestamptz NOT NULL DEFAULT now(),
  autor text NOT NULL DEFAULT '',
  acao public.acao_validacao NOT NULL,
  elemento_id uuid REFERENCES public.elementos_processo(id) ON DELETE SET NULL,
  texto text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- GRANTS, RLS, POLICIES, TRIGGERS, INDEXES for child tables
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['pools','transcricoes','documentos','participantes','elementos_processo','fluxos_sequencia','fluxos_mensagem','artefatos','perguntas_ia','avisos_validacao','versoes_processo','historico_validacao']
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Acesso pelo projeto" ON public.%I FOR ALL TO authenticated USING (public.has_project_access(projeto_id)) WITH CHECK (public.has_project_access(projeto_id))', t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()', t, t);
    EXECUTE format('CREATE INDEX idx_%I_projeto ON public.%I(projeto_id)', t, t);
  END LOOP;
END $$;
