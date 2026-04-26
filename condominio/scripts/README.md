# Scripts CondoOS

## seed-users.mjs

Cria os usuários de teste e funcionários do **Edifício Aurora** (condomínio demo do `seed.sql`).

### Pré-requisito: aplicar as migrations

Antes de rodar o seed de usuários, aplique as migrations 001–004 no Supabase:

```bash
# se você usa Supabase CLI conectado ao projeto cloud
supabase link --project-ref oqlphdnspeeaslikkihb
supabase db push
```

Ou cole o conteúdo de `supabase/migrations/00*.sql` no SQL Editor do dashboard, na ordem.

### Rodar o seed

```bash
npm run seed:users
```

Saída esperada:

```
+ Criado:    super@condoos.com.br (superadmin)
+ Criado:    admin@condoos.com.br (admin)
+ Criado:    sindico@aurora.com.br (sindico)
+ Criado:    porteiro@aurora.com.br (porteiro)
  ↳ funcionário criado: José Silva (porteiro)
+ Criado:    morador@aurora.com.br (morador)
  ↳ funcionário criado: Maria de Souza (zelador)
  ↳ funcionário criado: Roberto Pereira (faxineiro)
  ↳ funcionário criado: Pedro Almeida (jardineiro)
  ↳ funcionário criado: Lucas Ferreira (manutencao)
✓ Configuração de ponto salva (Av. Paulista 1000, raio 150m)
```

### Credenciais criadas

| Papel               | E-mail                       | Senha          | Painel                    |
|---------------------|------------------------------|----------------|---------------------------|
| Admin SaaS (super)  | super@condoos.com.br         | `Super@2026`   | `/superadmin/condominios` |
| Admin condomínio    | admin@condoos.com.br         | `Admin@2026`   | `/admin/dashboard`        |
| Síndico             | sindico@aurora.com.br        | `Sindico@2026` | `/sindico/dashboard`      |
| Porteiro            | porteiro@aurora.com.br       | `Porteiro@2026`| `/portaria/acesso`        |
| Morador             | morador@aurora.com.br        | `Morador@2026` | `/morador/inicio`         |

### Funcionários sem login (somente cadastro p/ folha + ponto via tablet)

- Maria de Souza — Zelador (Mat. Z001)
- Roberto Pereira — Faxineiro (Mat. F001)
- Pedro Almeida — Jardineiro (Mat. J001)
- Lucas Ferreira — Manutenção (Mat. M001)

### Ponto eletrônico — Portaria MTP 671/2021

A configuração padrão usa as coordenadas do Edifício Aurora (Av. Paulista, 1000):

- Latitude: `-23.5613`
- Longitude: `-46.6565`
- Raio (geofence): `150 m`
- Foto biométrica: **obrigatória**
- Geolocalização: **obrigatória**
- Fuso: `America/Sao_Paulo`

Para testar batendo ponto fora dessa região, ajuste em
`/sindico/funcionarios` → **Configurar ponto**.

### Idempotente

O script pode rodar múltiplas vezes. Se um e-mail já existir, atualiza a senha
e o `user_metadata`; se um CPF de funcionário já existir no condomínio, atualiza
os dados em vez de criar duplicado.
