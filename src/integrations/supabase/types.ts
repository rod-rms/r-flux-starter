export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      artefatos: {
        Row: {
          categoria: Database["public"]["Enums"]["categoria_artefato"]
          classificacao: Database["public"]["Enums"]["classificacao_artefato"]
          created_at: string
          descricao: string | null
          elementos_vinculados: Json
          id: string
          nome: string
          origem_url_ou_arquivo: string | null
          projeto_id: string
          responsavel: string | null
          status: Database["public"]["Enums"]["status_artefato"]
          updated_at: string
          versao: string | null
        }
        Insert: {
          categoria?: Database["public"]["Enums"]["categoria_artefato"]
          classificacao?: Database["public"]["Enums"]["classificacao_artefato"]
          created_at?: string
          descricao?: string | null
          elementos_vinculados?: Json
          id?: string
          nome: string
          origem_url_ou_arquivo?: string | null
          projeto_id: string
          responsavel?: string | null
          status?: Database["public"]["Enums"]["status_artefato"]
          updated_at?: string
          versao?: string | null
        }
        Update: {
          categoria?: Database["public"]["Enums"]["categoria_artefato"]
          classificacao?: Database["public"]["Enums"]["classificacao_artefato"]
          created_at?: string
          descricao?: string | null
          elementos_vinculados?: Json
          id?: string
          nome?: string
          origem_url_ou_arquivo?: string | null
          projeto_id?: string
          responsavel?: string | null
          status?: Database["public"]["Enums"]["status_artefato"]
          updated_at?: string
          versao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artefatos_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      avisos_validacao: {
        Row: {
          created_at: string
          descricao: string
          elemento_id: string | null
          id: string
          projeto_id: string
          tipo: Database["public"]["Enums"]["tipo_aviso"]
          titulo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descricao?: string
          elemento_id?: string | null
          id?: string
          projeto_id: string
          tipo?: Database["public"]["Enums"]["tipo_aviso"]
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string
          elemento_id?: string | null
          id?: string
          projeto_id?: string
          tipo?: Database["public"]["Enums"]["tipo_aviso"]
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "avisos_validacao_elemento_id_fkey"
            columns: ["elemento_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avisos_validacao_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos: {
        Row: {
          caminho_arquivo: string | null
          created_at: string
          descricao: string | null
          id: string
          nome: string
          projeto_id: string
          tipo: string
          updated_at: string
        }
        Insert: {
          caminho_arquivo?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          projeto_id: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          caminho_arquivo?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          projeto_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentos_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      elementos_processo: {
        Row: {
          artefatos_vinculados: Json
          comentarios: Json
          condicao: string | null
          confianca: Database["public"]["Enums"]["nivel_confianca"]
          controle: string | null
          created_at: string
          descricao: string | null
          entrada: string | null
          excecao: string | null
          fontes: Json
          frequencia: string | null
          gatilho: string | null
          id: string
          indicador: string | null
          lane_id: string | null
          mensagem: string | null
          nome: string | null
          pergunta: string | null
          pool_id: string | null
          prazo: string | null
          projeto_id: string
          regra_aplicada: string | null
          regra_negocio: string | null
          responsavel_area: string | null
          responsavel_decisao: string | null
          responsavel_papel: string | null
          resultado_esperado: string | null
          risco: string | null
          saida: string | null
          sistema_utilizado: string | null
          status: Database["public"]["Enums"]["status_validacao_elemento"]
          tempo_estimado: string | null
          tipo: Database["public"]["Enums"]["tipo_elemento"]
          tipo_atividade: Database["public"]["Enums"]["tipo_atividade"] | null
          tipo_evento: Database["public"]["Enums"]["tipo_evento"] | null
          tipo_gateway: Database["public"]["Enums"]["tipo_gateway"] | null
          updated_at: string
          x: number
          y: number
        }
        Insert: {
          artefatos_vinculados?: Json
          comentarios?: Json
          condicao?: string | null
          confianca?: Database["public"]["Enums"]["nivel_confianca"]
          controle?: string | null
          created_at?: string
          descricao?: string | null
          entrada?: string | null
          excecao?: string | null
          fontes?: Json
          frequencia?: string | null
          gatilho?: string | null
          id?: string
          indicador?: string | null
          lane_id?: string | null
          mensagem?: string | null
          nome?: string | null
          pergunta?: string | null
          pool_id?: string | null
          prazo?: string | null
          projeto_id: string
          regra_aplicada?: string | null
          regra_negocio?: string | null
          responsavel_area?: string | null
          responsavel_decisao?: string | null
          responsavel_papel?: string | null
          resultado_esperado?: string | null
          risco?: string | null
          saida?: string | null
          sistema_utilizado?: string | null
          status?: Database["public"]["Enums"]["status_validacao_elemento"]
          tempo_estimado?: string | null
          tipo: Database["public"]["Enums"]["tipo_elemento"]
          tipo_atividade?: Database["public"]["Enums"]["tipo_atividade"] | null
          tipo_evento?: Database["public"]["Enums"]["tipo_evento"] | null
          tipo_gateway?: Database["public"]["Enums"]["tipo_gateway"] | null
          updated_at?: string
          x?: number
          y?: number
        }
        Update: {
          artefatos_vinculados?: Json
          comentarios?: Json
          condicao?: string | null
          confianca?: Database["public"]["Enums"]["nivel_confianca"]
          controle?: string | null
          created_at?: string
          descricao?: string | null
          entrada?: string | null
          excecao?: string | null
          fontes?: Json
          frequencia?: string | null
          gatilho?: string | null
          id?: string
          indicador?: string | null
          lane_id?: string | null
          mensagem?: string | null
          nome?: string | null
          pergunta?: string | null
          pool_id?: string | null
          prazo?: string | null
          projeto_id?: string
          regra_aplicada?: string | null
          regra_negocio?: string | null
          responsavel_area?: string | null
          responsavel_decisao?: string | null
          responsavel_papel?: string | null
          resultado_esperado?: string | null
          risco?: string | null
          saida?: string | null
          sistema_utilizado?: string | null
          status?: Database["public"]["Enums"]["status_validacao_elemento"]
          tempo_estimado?: string | null
          tipo?: Database["public"]["Enums"]["tipo_elemento"]
          tipo_atividade?: Database["public"]["Enums"]["tipo_atividade"] | null
          tipo_evento?: Database["public"]["Enums"]["tipo_evento"] | null
          tipo_gateway?: Database["public"]["Enums"]["tipo_gateway"] | null
          updated_at?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "elementos_processo_pool_id_fkey"
            columns: ["pool_id"]
            isOneToOne: false
            referencedRelation: "pools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "elementos_processo_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      fluxos_mensagem: {
        Row: {
          created_at: string
          destino_id: string | null
          id: string
          origem_id: string | null
          projeto_id: string
          rotulo: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          destino_id?: string | null
          id?: string
          origem_id?: string | null
          projeto_id: string
          rotulo?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          destino_id?: string | null
          id?: string
          origem_id?: string | null
          projeto_id?: string
          rotulo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fluxos_mensagem_destino_id_fkey"
            columns: ["destino_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fluxos_mensagem_origem_id_fkey"
            columns: ["origem_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fluxos_mensagem_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      fluxos_sequencia: {
        Row: {
          created_at: string
          destino_id: string | null
          id: string
          origem_id: string | null
          projeto_id: string
          rotulo: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          destino_id?: string | null
          id?: string
          origem_id?: string | null
          projeto_id: string
          rotulo?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          destino_id?: string | null
          id?: string
          origem_id?: string | null
          projeto_id?: string
          rotulo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fluxos_sequencia_destino_id_fkey"
            columns: ["destino_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fluxos_sequencia_origem_id_fkey"
            columns: ["origem_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fluxos_sequencia_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_validacao: {
        Row: {
          acao: Database["public"]["Enums"]["acao_validacao"]
          autor: string
          created_at: string
          data: string
          elemento_id: string | null
          id: string
          projeto_id: string
          texto: string | null
          updated_at: string
        }
        Insert: {
          acao: Database["public"]["Enums"]["acao_validacao"]
          autor?: string
          created_at?: string
          data?: string
          elemento_id?: string | null
          id?: string
          projeto_id: string
          texto?: string | null
          updated_at?: string
        }
        Update: {
          acao?: Database["public"]["Enums"]["acao_validacao"]
          autor?: string
          created_at?: string
          data?: string
          elemento_id?: string | null
          id?: string
          projeto_id?: string
          texto?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "historico_validacao_elemento_id_fkey"
            columns: ["elemento_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_validacao_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      participantes: {
        Row: {
          confirmado: boolean
          created_at: string
          id: string
          nome: string
          pool_id: string | null
          projeto_id: string
          tipo: Database["public"]["Enums"]["tipo_participante"]
          updated_at: string
        }
        Insert: {
          confirmado?: boolean
          created_at?: string
          id?: string
          nome: string
          pool_id?: string | null
          projeto_id: string
          tipo?: Database["public"]["Enums"]["tipo_participante"]
          updated_at?: string
        }
        Update: {
          confirmado?: boolean
          created_at?: string
          id?: string
          nome?: string
          pool_id?: string | null
          projeto_id?: string
          tipo?: Database["public"]["Enums"]["tipo_participante"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "participantes_pool_id_fkey"
            columns: ["pool_id"]
            isOneToOne: false
            referencedRelation: "pools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participantes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis_usuario: {
        Row: {
          created_at: string
          id: string
          nome: string
          papel: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          nome?: string
          papel?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          papel?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      perguntas_ia: {
        Row: {
          atribuido_para: string | null
          created_at: string
          elemento_id: string | null
          elemento_nome: string | null
          fonte_trecho: string | null
          id: string
          pergunta: string
          projeto_id: string
          respondido_em: string | null
          respondido_por: string | null
          resposta: string | null
          status: Database["public"]["Enums"]["status_pergunta"]
          sugestao_aplicacao: string | null
          updated_at: string
        }
        Insert: {
          atribuido_para?: string | null
          created_at?: string
          elemento_id?: string | null
          elemento_nome?: string | null
          fonte_trecho?: string | null
          id?: string
          pergunta: string
          projeto_id: string
          respondido_em?: string | null
          respondido_por?: string | null
          resposta?: string | null
          status?: Database["public"]["Enums"]["status_pergunta"]
          sugestao_aplicacao?: string | null
          updated_at?: string
        }
        Update: {
          atribuido_para?: string | null
          created_at?: string
          elemento_id?: string | null
          elemento_nome?: string | null
          fonte_trecho?: string | null
          id?: string
          pergunta?: string
          projeto_id?: string
          respondido_em?: string | null
          respondido_por?: string | null
          resposta?: string | null
          status?: Database["public"]["Enums"]["status_pergunta"]
          sugestao_aplicacao?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "perguntas_ia_elemento_id_fkey"
            columns: ["elemento_id"]
            isOneToOne: false
            referencedRelation: "elementos_processo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perguntas_ia_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      pools: {
        Row: {
          created_at: string
          id: string
          nome: string
          projeto_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          nome: string
          projeto_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          projeto_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pools_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projetos: {
        Row: {
          analista_responsavel: string
          area_mapeada: string
          contexto_processo: Json | null
          created_at: string
          data_inicio: string | null
          dono_do_processo: string
          escopo: string
          id: string
          macroprocesso: string | null
          nome: string
          nome_processo: string
          objetivo_mapeamento: string
          oportunidades_melhoria: Json
          organizacao: string
          participantes_reuniao: string[]
          premissas: string | null
          previsao_conclusao: string | null
          progresso: number
          relatorio_qualidade: Json | null
          status: Database["public"]["Enums"]["status_projeto"]
          updated_at: string
          user_id: string
        }
        Insert: {
          analista_responsavel?: string
          area_mapeada?: string
          contexto_processo?: Json | null
          created_at?: string
          data_inicio?: string | null
          dono_do_processo?: string
          escopo?: string
          id?: string
          macroprocesso?: string | null
          nome: string
          nome_processo?: string
          objetivo_mapeamento?: string
          oportunidades_melhoria?: Json
          organizacao?: string
          participantes_reuniao?: string[]
          premissas?: string | null
          previsao_conclusao?: string | null
          progresso?: number
          relatorio_qualidade?: Json | null
          status?: Database["public"]["Enums"]["status_projeto"]
          updated_at?: string
          user_id?: string
        }
        Update: {
          analista_responsavel?: string
          area_mapeada?: string
          contexto_processo?: Json | null
          created_at?: string
          data_inicio?: string | null
          dono_do_processo?: string
          escopo?: string
          id?: string
          macroprocesso?: string | null
          nome?: string
          nome_processo?: string
          objetivo_mapeamento?: string
          oportunidades_melhoria?: Json
          organizacao?: string
          participantes_reuniao?: string[]
          premissas?: string | null
          previsao_conclusao?: string | null
          progresso?: number
          relatorio_qualidade?: Json | null
          status?: Database["public"]["Enums"]["status_projeto"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sessoes_convidado: {
        Row: {
          bloqueio_ate: string | null
          created_at: string
          encerrado_em: string | null
          expira_em: string
          id: string
          iniciado_em: string
          ip_hash: string
          updated_at: string
          user_id: string
        }
        Insert: {
          bloqueio_ate?: string | null
          created_at?: string
          encerrado_em?: string | null
          expira_em: string
          id?: string
          iniciado_em?: string
          ip_hash: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bloqueio_ate?: string | null
          created_at?: string
          encerrado_em?: string | null
          expira_em?: string
          id?: string
          iniciado_em?: string
          ip_hash?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transcricoes: {
        Row: {
          created_at: string
          data: string | null
          id: string
          nome_reuniao: string
          participantes: string[]
          projeto_id: string
          segmentos: Json
          texto: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data?: string | null
          id?: string
          nome_reuniao?: string
          participantes?: string[]
          projeto_id: string
          segmentos?: Json
          texto?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: string | null
          id?: string
          nome_reuniao?: string
          participantes?: string[]
          projeto_id?: string
          segmentos?: Json
          texto?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transcricoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      versoes_processo: {
        Row: {
          autor: string
          created_at: string
          data: string
          id: string
          numero: number
          oficial: boolean
          projeto_id: string
          resumo_mudanca: string
          resumo_quantitativo: Json
          status: string
          updated_at: string
        }
        Insert: {
          autor?: string
          created_at?: string
          data?: string
          id?: string
          numero?: number
          oficial?: boolean
          projeto_id: string
          resumo_mudanca?: string
          resumo_quantitativo?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          autor?: string
          created_at?: string
          data?: string
          id?: string
          numero?: number
          oficial?: boolean
          projeto_id?: string
          resumo_mudanca?: string
          resumo_quantitativo?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "versoes_processo_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_project_access: { Args: { _projeto_id: string }; Returns: boolean }
      limpar_sessoes_convidado_expiradas: {
        Args: never
        Returns: {
          user_id: string
        }[]
      }
    }
    Enums: {
      acao_validacao:
        | "comentario"
        | "validacao"
        | "ajuste_solicitado"
        | "aprovacao"
        | "rejeicao"
      categoria_artefato:
        | "procedimento"
        | "instrucao_trabalho"
        | "politica"
        | "formulario"
        | "checklist"
        | "modelo_email"
        | "planilha"
        | "relatorio"
        | "evidencia"
        | "print_sistema"
        | "video"
        | "link"
        | "dashboard"
        | "indicador"
        | "legislacao"
        | "contrato"
        | "manual"
        | "documento_entrada"
        | "documento_saida"
        | "arquivo_apoio"
      classificacao_artefato: "entrada" | "saida" | "evidencia" | "referencia"
      nivel_confianca: "alta" | "media" | "baixa"
      status_artefato: "ativo" | "desatualizado" | "obrigatorio_pendente"
      status_pergunta:
        | "aberta"
        | "atribuida"
        | "respondida"
        | "aplicada_ao_fluxo"
        | "nao_aplicavel"
        | "pendente_de_validacao"
      status_projeto:
        | "nao_iniciado"
        | "coleta_de_informacoes"
        | "em_transcricao"
        | "em_analise_pela_ia"
        | "fluxo_preliminar_gerado"
        | "em_revisao"
        | "aguardando_esclarecimentos"
        | "em_validacao"
        | "ajustes_solicitados"
        | "aprovado"
        | "publicado"
        | "arquivado"
      status_validacao_elemento:
        | "gerado_pela_ia"
        | "em_revisao"
        | "duvida_pendente"
        | "ajustado_pelo_analista"
        | "enviado_para_validacao"
        | "validado_pela_area"
        | "ajuste_solicitado"
        | "aprovado"
        | "rejeitado"
        | "nao_aplicavel"
      tipo_atividade:
        | "tarefa_usuario"
        | "tarefa_manual"
        | "tarefa_servico"
        | "tarefa_generica"
      tipo_aviso: "erro" | "alerta" | "sugestao" | "informacao"
      tipo_elemento: "atividade" | "gateway" | "evento"
      tipo_evento:
        | "inicio"
        | "fim"
        | "intermediario_mensagem"
        | "intermediario_timer"
      tipo_gateway: "exclusivo" | "paralelo"
      tipo_participante: "area" | "papel" | "sistema" | "externo"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      acao_validacao: [
        "comentario",
        "validacao",
        "ajuste_solicitado",
        "aprovacao",
        "rejeicao",
      ],
      categoria_artefato: [
        "procedimento",
        "instrucao_trabalho",
        "politica",
        "formulario",
        "checklist",
        "modelo_email",
        "planilha",
        "relatorio",
        "evidencia",
        "print_sistema",
        "video",
        "link",
        "dashboard",
        "indicador",
        "legislacao",
        "contrato",
        "manual",
        "documento_entrada",
        "documento_saida",
        "arquivo_apoio",
      ],
      classificacao_artefato: ["entrada", "saida", "evidencia", "referencia"],
      nivel_confianca: ["alta", "media", "baixa"],
      status_artefato: ["ativo", "desatualizado", "obrigatorio_pendente"],
      status_pergunta: [
        "aberta",
        "atribuida",
        "respondida",
        "aplicada_ao_fluxo",
        "nao_aplicavel",
        "pendente_de_validacao",
      ],
      status_projeto: [
        "nao_iniciado",
        "coleta_de_informacoes",
        "em_transcricao",
        "em_analise_pela_ia",
        "fluxo_preliminar_gerado",
        "em_revisao",
        "aguardando_esclarecimentos",
        "em_validacao",
        "ajustes_solicitados",
        "aprovado",
        "publicado",
        "arquivado",
      ],
      status_validacao_elemento: [
        "gerado_pela_ia",
        "em_revisao",
        "duvida_pendente",
        "ajustado_pelo_analista",
        "enviado_para_validacao",
        "validado_pela_area",
        "ajuste_solicitado",
        "aprovado",
        "rejeitado",
        "nao_aplicavel",
      ],
      tipo_atividade: [
        "tarefa_usuario",
        "tarefa_manual",
        "tarefa_servico",
        "tarefa_generica",
      ],
      tipo_aviso: ["erro", "alerta", "sugestao", "informacao"],
      tipo_elemento: ["atividade", "gateway", "evento"],
      tipo_evento: [
        "inicio",
        "fim",
        "intermediario_mensagem",
        "intermediario_timer",
      ],
      tipo_gateway: ["exclusivo", "paralelo"],
      tipo_participante: ["area", "papel", "sistema", "externo"],
    },
  },
} as const
