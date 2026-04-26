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
export type CargoFuncionario =
  | 'porteiro'
  | 'zelador'
  | 'faxineiro'
  | 'jardineiro'
  | 'manutencao'
  | 'sindico_profissional'
  | 'administrativo'
  | 'seguranca'
  | 'outros'
export type RegimeJornada =
  | '12x36'
  | '6x1'
  | '5x2'
  | '8h_dia'
  | '6h_dia'
  | '44h_semana'
  | 'escala_livre'
export type TipoMarcacao = 'entrada' | 'saida_intervalo' | 'volta_intervalo' | 'saida'
export type OrigemMarcacao = 'rep_p_app' | 'manual_ajuste'
export type StatusAssembleia = 'agendada' | 'em_andamento' | 'encerrada' | 'cancelada'
export type ModalidadeAssembleia = 'presencial' | 'virtual' | 'hibrida'
export type EspeciePet = 'cao' | 'gato' | 'ave' | 'roedor' | 'reptil' | 'peixe' | 'outro'
export type PortePet = 'mini' | 'pequeno' | 'medio' | 'grande' | 'gigante'
export type TipoVeiculo = 'carro' | 'moto' | 'bicicleta' | 'caminhao' | 'patinete' | 'outro'
export type StatusEnquete = 'rascunho' | 'aberta' | 'encerrada'
export type StatusAchado = 'encontrado' | 'devolvido' | 'descartado'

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
      funcionarios: {
        Row: {
          id: string
          condominio_id: string
          perfil_id: string | null
          nome: string
          cpf: string
          pis_pasep: string | null
          rg: string | null
          data_nascimento: string | null
          cargo: CargoFuncionario
          cargo_descricao: string | null
          matricula: string | null
          ctps: string | null
          data_admissao: string
          data_demissao: string | null
          salario_base: number | null
          regime: RegimeJornada
          carga_horaria_sem: number
          jornada_inicio: string | null
          jornada_fim: string | null
          intervalo_minutos: number
          telefone: string | null
          email: string | null
          endereco: string | null
          contato_emergencia: string | null
          foto_cadastro_url: string | null
          observacoes: string | null
          ativo: boolean
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['funcionarios']['Row']> & {
          condominio_id: string
          nome: string
          cpf: string
          cargo: CargoFuncionario
          data_admissao: string
        }
        Update: Partial<Database['public']['Tables']['funcionarios']['Row']>
      }
      ponto_configuracoes: {
        Row: {
          condominio_id: string
          latitude: number
          longitude: number
          raio_metros: number
          exigir_foto: boolean
          exigir_localizacao: boolean
          fuso_horario: string
          cnpj_empregador: string | null
          razao_social: string | null
          inscricao_cei_caepf: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['ponto_configuracoes']['Row']> & {
          condominio_id: string
          latitude: number
          longitude: number
        }
        Update: Partial<Database['public']['Tables']['ponto_configuracoes']['Row']>
      }
      registros_ponto: {
        Row: {
          id: string
          nsr: number
          condominio_id: string
          funcionario_id: string
          cpf: string
          pis_pasep: string | null
          nome: string
          cargo: CargoFuncionario
          tipo: TipoMarcacao
          origem: OrigemMarcacao
          marcado_em: string
          fuso_horario: string
          latitude: number | null
          longitude: number | null
          precisao_metros: number | null
          distancia_metros: number | null
          dentro_geofence: boolean | null
          foto_url: string | null
          foto_hash: string | null
          dispositivo_user_agent: string | null
          dispositivo_ip: string | null
          hash_registro: string
          comprovante_numero: string
          ajuste_de_id: string | null
          motivo_ajuste: string | null
          ajuste_aprovado_por: string | null
          criado_por: string | null
          criado_em: string
        }
        Insert: Partial<Database['public']['Tables']['registros_ponto']['Row']> & {
          condominio_id: string
          funcionario_id: string
          cpf: string
          nome: string
          cargo: CargoFuncionario
          tipo: TipoMarcacao
          hash_registro: string
          comprovante_numero: string
        }
        Update: never
      }
      admin_condominios: {
        Row: {
          admin_id: string
          condominio_id: string
          convidado_por: string | null
          convite_aceito_em: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: Partial<Database['public']['Tables']['admin_condominios']['Row']> & {
          admin_id: string
          condominio_id: string
        }
        Update: Partial<Database['public']['Tables']['admin_condominios']['Row']>
      }
      convites_admin: {
        Row: {
          id: string
          condominio_id: string
          email: string
          token: string
          convidado_por: string
          mensagem: string | null
          expira_em: string
          aceito_em: string | null
          aceito_por: string | null
          cancelado_em: string | null
          criado_em: string
        }
        Insert: Partial<Database['public']['Tables']['convites_admin']['Row']> & {
          condominio_id: string
          email: string
          convidado_por: string
        }
        Update: Partial<Database['public']['Tables']['convites_admin']['Row']>
      }
      assembleias: {
        Row: {
          id: string
          condominio_id: string
          titulo: string
          descricao: string | null
          pauta: string | null
          modalidade: ModalidadeAssembleia
          link_video: string | null
          local: string | null
          data_inicio: string
          data_fim: string | null
          quorum_minimo: number
          status: StatusAssembleia
          ata_url: string | null
          edital_url: string | null
          criado_por: string
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['assembleias']['Row']> & {
          condominio_id: string
          titulo: string
          modalidade: ModalidadeAssembleia
          data_inicio: string
          criado_por: string
        }
        Update: Partial<Database['public']['Tables']['assembleias']['Row']>
      }
      pautas_assembleia: {
        Row: {
          id: string
          assembleia_id: string
          ordem: number
          titulo: string
          descricao: string | null
          permite_abstencao: boolean
          exige_maioria: string
          encerrada: boolean
          encerrada_em: string | null
          criado_em: string
        }
        Insert: Partial<Database['public']['Tables']['pautas_assembleia']['Row']> & {
          assembleia_id: string
          titulo: string
        }
        Update: Partial<Database['public']['Tables']['pautas_assembleia']['Row']>
      }
      opcoes_pauta: {
        Row: {
          id: string
          pauta_id: string
          ordem: number
          texto: string
        }
        Insert: { id?: string; pauta_id: string; ordem?: number; texto: string }
        Update: Partial<Database['public']['Tables']['opcoes_pauta']['Row']>
      }
      presencas_assembleia: {
        Row: {
          assembleia_id: string
          perfil_id: string
          unidade_id: string | null
          presenca_em: string
          procuracao_para: string | null
        }
        Insert: Partial<Database['public']['Tables']['presencas_assembleia']['Row']> & {
          assembleia_id: string
          perfil_id: string
        }
        Update: Partial<Database['public']['Tables']['presencas_assembleia']['Row']>
      }
      votos_assembleia: {
        Row: {
          id: string
          pauta_id: string
          perfil_id: string
          unidade_id: string | null
          opcao_id: string | null
          abstencao: boolean
          ip: string | null
          votado_em: string
        }
        Insert: Partial<Database['public']['Tables']['votos_assembleia']['Row']> & {
          pauta_id: string
          perfil_id: string
        }
        Update: never
      }
      pets: {
        Row: {
          id: string
          condominio_id: string
          unidade_id: string
          morador_id: string
          nome: string
          especie: EspeciePet
          raca: string | null
          porte: PortePet | null
          cor: string | null
          data_nascimento: string | null
          peso_kg: number | null
          vacina_antirrabica_em: string | null
          vacina_v8_v10_em: string | null
          vermifugacao_em: string | null
          observacoes: string | null
          foto_url: string | null
          microchip: string | null
          ativo: boolean
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['pets']['Row']> & {
          condominio_id: string
          unidade_id: string
          morador_id: string
          nome: string
          especie: EspeciePet
        }
        Update: Partial<Database['public']['Tables']['pets']['Row']>
      }
      veiculos: {
        Row: {
          id: string
          condominio_id: string
          unidade_id: string
          morador_id: string
          tipo: TipoVeiculo
          marca: string | null
          modelo: string | null
          cor: string | null
          placa: string | null
          ano: number | null
          vaga: string | null
          tag_acesso: string | null
          observacoes: string | null
          foto_url: string | null
          ativo: boolean
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['veiculos']['Row']> & {
          condominio_id: string
          unidade_id: string
          morador_id: string
          tipo: TipoVeiculo
        }
        Update: Partial<Database['public']['Tables']['veiculos']['Row']>
      }
      enquetes: {
        Row: {
          id: string
          condominio_id: string
          titulo: string
          pergunta: string
          descricao: string | null
          status: StatusEnquete
          multipla_escolha: boolean
          anonima: boolean
          publica_resultado: boolean
          inicia_em: string
          encerra_em: string | null
          criada_por: string
          criado_em: string
        }
        Insert: Partial<Database['public']['Tables']['enquetes']['Row']> & {
          condominio_id: string
          titulo: string
          pergunta: string
          criada_por: string
        }
        Update: Partial<Database['public']['Tables']['enquetes']['Row']>
      }
      opcoes_enquete: {
        Row: {
          id: string
          enquete_id: string
          ordem: number
          texto: string
        }
        Insert: { id?: string; enquete_id: string; ordem?: number; texto: string }
        Update: Partial<Database['public']['Tables']['opcoes_enquete']['Row']>
      }
      votos_enquete: {
        Row: {
          id: string
          enquete_id: string
          opcao_id: string
          perfil_id: string
          votado_em: string
        }
        Insert: { id?: string; enquete_id: string; opcao_id: string; perfil_id: string; votado_em?: string }
        Update: never
      }
      achados_perdidos: {
        Row: {
          id: string
          condominio_id: string
          titulo: string
          descricao: string | null
          local_encontro: string | null
          encontrado_em: string
          registrado_por: string
          status: StatusAchado
          devolvido_em: string | null
          devolvido_para: string | null
          foto_url: string | null
          observacoes: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['achados_perdidos']['Row']> & {
          condominio_id: string
          titulo: string
          registrado_por: string
        }
        Update: Partial<Database['public']['Tables']['achados_perdidos']['Row']>
      }
      manutencoes_preventivas: {
        Row: {
          id: string
          condominio_id: string
          titulo: string
          descricao: string | null
          area: string | null
          responsavel_id: string | null
          prestador_id: string | null
          frequencia: string
          proxima_em: string
          ultima_em: string | null
          custo_estimado: number | null
          ativo: boolean
          criado_por: string
          criado_em: string
          atualizado_em: string
        }
        Insert: Partial<Database['public']['Tables']['manutencoes_preventivas']['Row']> & {
          condominio_id: string
          titulo: string
          frequencia: string
          proxima_em: string
          criado_por: string
        }
        Update: Partial<Database['public']['Tables']['manutencoes_preventivas']['Row']>
      }
      registros_manutencao: {
        Row: {
          id: string
          manutencao_id: string
          executado_em: string
          executado_por: string | null
          prestador_id: string | null
          status: string
          custo_real: number | null
          observacoes: string | null
          laudo_url: string | null
          fotos: string[]
          criado_em: string
        }
        Insert: Partial<Database['public']['Tables']['registros_manutencao']['Row']> & {
          manutencao_id: string
        }
        Update: Partial<Database['public']['Tables']['registros_manutencao']['Row']>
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
      cargo_funcionario: CargoFuncionario
      regime_jornada: RegimeJornada
      tipo_marcacao: TipoMarcacao
      origem_marcacao: OrigemMarcacao
    }
  }
}
