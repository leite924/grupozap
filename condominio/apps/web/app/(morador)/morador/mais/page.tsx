import Link from 'next/link'
import {
  CalendarDays,
  Vote,
  BarChart3,
  PawPrint,
  Car,
  UserCheck,
  Search,
  FileText,
} from 'lucide-react'

export const metadata = { title: 'Mais' }

const ITENS = [
  {
    label: 'Reservas',
    desc: 'Reservar áreas comuns',
    href: '/morador/reservas',
    icon: CalendarDays,
    color: 'bg-blue-100 text-blue-700',
  },
  {
    label: 'Assembleias',
    desc: 'Presença e votação',
    href: '/morador/assembleias',
    icon: Vote,
    color: 'bg-purple-100 text-purple-700',
  },
  {
    label: 'Enquetes',
    desc: 'Votar nas decisões',
    href: '/morador/enquetes',
    icon: BarChart3,
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    label: 'Pets',
    desc: 'Cadastrar animais',
    href: '/morador/pets',
    icon: PawPrint,
    color: 'bg-amber-100 text-amber-700',
  },
  {
    label: 'Veículos',
    desc: 'Cadastrar carros e motos',
    href: '/morador/veiculos',
    icon: Car,
    color: 'bg-indigo-100 text-indigo-700',
  },
  {
    label: 'Visitantes',
    desc: 'Pré-autorizar entradas',
    href: '/morador/visitantes',
    icon: UserCheck,
    color: 'bg-cyan-100 text-cyan-700',
  },
  {
    label: 'Achados & Perdidos',
    desc: 'Itens disponíveis',
    href: '/morador/achados-perdidos',
    icon: Search,
    color: 'bg-pink-100 text-pink-700',
  },
  {
    label: 'Documentos',
    desc: 'Atas, convenção e mais',
    href: '/morador/documentos',
    icon: FileText,
    color: 'bg-gray-100 text-gray-700',
  },
]

export default function MaisPage() {
  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Mais</h1>
        <p className="text-sm text-muted-foreground mt-1">Tudo que você pode fazer aqui</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ITENS.map((it) => {
          const Icon = it.icon
          return (
            <Link
              key={it.href}
              href={it.href}
              className="bg-card rounded-xl border border-border shadow-sm p-4 flex flex-col gap-2 hover:shadow-md transition"
            >
              <div className={`h-10 w-10 rounded-xl ${it.color} flex items-center justify-center`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{it.label}</p>
                <p className="text-[11px] text-muted-foreground">{it.desc}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
