export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Role = 'sindico' | 'porteiro' | 'morador' | 'prestador' | 'admin' | 'superadmin'
export type Plano = 'essencial' | 'pro' | 'enterprise'
export type StatusChamado = 'aberto' | 'em_andamento' | 'resolvido' | 'cancelado'
export type PrioridadeChamado = 'baixa' | 'media' | 'alta' | 'urgente'
export type CategoriaChamado = 'eletrico' | 'hidraulico' | 'estrutural' | 'limpeza' | 'seguranca' | 'outros'
export type StatusReserva = 'pendente' | 'confirmada' | 'cancelada'
export type StatusCobranca = 'pendente' | 'pago' | 'vencido' | 'cancelado'
export type StatusEncomenda = 'aguardando' | 'retirada'
export type TipoUnidade = 'residencial' | 'comercial'

export interface Database {
  public: {
    Tables: {
      condominios: {
        Row: {
          id: string
          nome: string
          cnpj: string | null
          plano: Plano
          slug: string
          configuracoes: Json
          endereco: string | null
          cidade: string | null
          estado: string | null
          cep: string | null
          logo_url: string | null
          ativo: boolean
          criado_em: string
          atualizado_em: string
        }
        Insert: Omit<Database['public']['Tables']['condominios']['Row'], 'id' | 'criado_em' | 'atualizado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['condominios']['Insert']>
      }
      perfis: {
        Row: {
          id: string
          condominio_id: string
          role: Role
          nome: string
          email: string | null
          telefone: string | null
          cpf: string | null
          avatar_url: string | null
          ativo: boolean
          criado_em: string
          atualizado_em: string
        }
        Insert: Omit<Database['public']['Tables']['perfis']['Row'], 'criado_em' | 'atualizado_em'>
        Update: Partial<Database['public']['Tables']['perfis']['Insert']>
      }
      unidades: {
        Row: {
          id: string
          condominio_id: string
          bloco: string | null
          numero: string
          tipo: TipoUnidade
          proprietario_id: string | null
          morador_id: string | null
          inadimplente: boolean
          metragem: number | null
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['unidades']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['unidades']['Insert']>
      }
      chamados: {
        Row: {
          id: string
          condominio_id: string
          solicitante_id: string
          prestador_id: string | null
          titulo: string
          descricao: string
          categoria: CategoriaChamado
          status: StatusChamado
          prioridade: PrioridadeChamado
          fotos: string[]
          local: string | null
          observacoes: string | null
          resolvido_em: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: Omit<Database['public']['Tables']['chamados']['Row'], 'id' | 'criado_em' | 'atualizado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['chamados']['Insert']>
      }
      areas_comuns: {
        Row: {
          id: string
          condominio_id: string
          nome: string
          descricao: string | null
          capacidade: number | null
          horario_inicio: string
          horario_fim: string
          dias_permitidos: number[]
          valor_taxa: number
          ativo: boolean
          foto_url: string | null
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['areas_comuns']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['areas_comuns']['Insert']>
      }
      reservas: {
        Row: {
          id: string
          condominio_id: string
          area_id: string
          morador_id: string
          unidade_id: string
          data_inicio: string
          data_fim: string
          status: StatusReserva
          observacoes: string | null
          aprovado_por: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: Omit<Database['public']['Tables']['reservas']['Row'], 'id' | 'criado_em' | 'atualizado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['reservas']['Insert']>
      }
      acessos: {
        Row: {
          id: string
          condominio_id: string
          visitante_nome: string
          visitante_doc: string | null
          visitante_foto: string | null
          unidade_destino: string
          porteiro_id: string | null
          entrada_em: string
          saida_em: string | null
          qr_token: string | null
          motivo: string | null
          veiculo_placa: string | null
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['acessos']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['acessos']['Insert']>
      }
      cobrancas: {
        Row: {
          id: string
          condominio_id: string
          unidade_id: string
          descricao: string
          valor: number
          vencimento: string
          status: StatusCobranca
          asaas_id: string | null
          boleto_url: string | null
          pix_copia_cola: string | null
          pago_em: string | null
          competencia: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: Omit<Database['public']['Tables']['cobrancas']['Row'], 'id' | 'criado_em' | 'atualizado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['cobrancas']['Insert']>
      }
      comunicados: {
        Row: {
          id: string
          condominio_id: string
          autor_id: string
          titulo: string
          conteudo: string
          urgente: boolean
          destinatarios: Json
          publicado_em: string | null
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['comunicados']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['comunicados']['Insert']>
      }
      encomendas: {
        Row: {
          id: string
          condominio_id: string
          unidade_id: string
          porteiro_id: string | null
          remetente: string
          descricao: string | null
          foto_url: string | null
          recebida_em: string
          retirada_em: string | null
          retirado_por: string | null
          status: StatusEncomenda
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['encomendas']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['encomendas']['Insert']>
      }
      visitantes_pre_autorizados: {
        Row: {
          id: string
          condominio_id: string
          unidade_id: string
          morador_id: string
          visitante_nome: string
          visitante_doc: string | null
          data_validade: string | null
          recorrente: boolean
          qr_token: string
          ativo: boolean
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['visitantes_pre_autorizados']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['visitantes_pre_autorizados']['Insert']>
      }
      documentos: {
        Row: {
          id: string
          condominio_id: string
          titulo: string
          descricao: string | null
          categoria: string
          arquivo_url: string
          arquivo_nome: string
          tamanho_bytes: number | null
          uploader_id: string
          publico: boolean
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['documentos']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['documentos']['Insert']>
      }
      prestadores: {
        Row: {
          id: string
          user_id: string
          cnpj: string | null
          razao_social: string
          especialidades: string[]
          avaliacao_media: number | null
          ativo: boolean
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['prestadores']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['prestadores']['Insert']>
      }
      propostas: {
        Row: {
          id: string
          chamado_id: string
          prestador_id: string
          descricao: string
          valor: number
          prazo_dias: number
          status: 'pendente' | 'aceita' | 'recusada'
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['propostas']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: Partial<Database['public']['Tables']['propostas']['Insert']>
      }
      logs_auditoria: {
        Row: {
          id: string
          condominio_id: string | null
          user_id: string | null
          acao: string
          tabela: string | null
          registro_id: string | null
          dados_antes: Json | null
          dados_depois: Json | null
          ip: string | null
          criado_em: string
        }
        Insert: Omit<Database['public']['Tables']['logs_auditoria']['Row'], 'id' | 'criado_em'> & { id?: string }
        Update: never
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_inadimplencia_stats: {
        Args: { p_condominio_id: string }
        Returns: { total_unidades: number; inadimplentes: number; valor_total: number }
      }
    }
    Enums: {
      role: Role
      plano: Plano
      status_chamado: StatusChamado
      prioridade_chamado: PrioridadeChamado
      categoria_chamado: CategoriaChamado
      status_reserva: StatusReserva
      status_cobranca: StatusCobranca
      status_encomenda: StatusEncomenda
      tipo_unidade: TipoUnidade
    }
  }
}
