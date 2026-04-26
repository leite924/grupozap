'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, MapPin, Loader2, CheckCircle2, AlertTriangle, RefreshCcw } from 'lucide-react'
import { registrarPonto } from '@/lib/actions/ponto'

type TipoMarcacao = 'entrada' | 'saida_intervalo' | 'volta_intervalo' | 'saida'

const TIPO_LABEL: Record<TipoMarcacao, string> = {
  entrada: 'Entrada',
  saida_intervalo: 'Saída p/ intervalo',
  volta_intervalo: 'Retorno do intervalo',
  saida: 'Saída',
}

interface Coords {
  latitude: number
  longitude: number
  accuracy: number
}

interface Props {
  funcionario: { nome: string; cargo: string; matricula: string | null }
  config: {
    latitude: number
    longitude: number
    raio_metros: number
    exigir_foto: boolean
    exigir_localizacao: boolean
    fuso_horario: string
    razao_social: string | null
  }
  tipoSugerido: TipoMarcacao
}

function distanciaMetros(a: Coords, bLat: number, bLng: number) {
  const R = 6371000
  const toRad = (n: number) => (n * Math.PI) / 180
  const dLat = toRad(bLat - a.latitude)
  const dLng = toRad(bLng - a.longitude)
  const lat1 = toRad(a.latitude)
  const lat2 = toRad(bLat)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function PontoBatedor({ funcionario, config, tipoSugerido }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [tipo, setTipo] = useState<TipoMarcacao>(tipoSugerido)
  const [coords, setCoords] = useState<Coords | null>(null)
  const [foto, setFoto] = useState<string | null>(null)
  const [cameraPronta, setCameraPronta] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [agora, setAgora] = useState(new Date())
  const [comprovante, setComprovante] = useState<{
    nsr: number
    comprovante: string
    hash: string
    marcado_em: string
    tipo: string
  } | null>(null)

  // Relógio em tempo real
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Captura GPS
  useEffect(() => {
    if (!config.exigir_localizacao) return
    if (!('geolocation' in navigator)) {
      setErro('Este dispositivo não suporta geolocalização')
      return
    }
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        })
      },
      (e) => setErro(`Erro de localização: ${e.message}`),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    )
    return () => navigator.geolocation.clearWatch(watch)
  }, [config.exigir_localizacao])

  // Captura câmera
  useEffect(() => {
    if (!config.exigir_foto) return
    let mounted = true
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false })
      .then((stream) => {
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
          setCameraPronta(true)
        }
      })
      .catch(() => setErro('Não foi possível acessar a câmera'))

    return () => {
      mounted = false
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [config.exigir_foto])

  function tirarFoto() {
    if (!videoRef.current || !canvasRef.current) return
    const v = videoRef.current
    const c = canvasRef.current
    c.width = v.videoWidth || 640
    c.height = v.videoHeight || 480
    const ctx = c.getContext('2d')!
    ctx.drawImage(v, 0, 0, c.width, c.height)

    // Marca data/hora e coordenadas na imagem (boa prática para auditoria)
    const stamp = agora.toLocaleString('pt-BR')
    const txt = coords
      ? `${stamp}  ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`
      : stamp
    ctx.font = 'bold 16px sans-serif'
    ctx.textBaseline = 'bottom'
    const padding = 8
    const metrics = ctx.measureText(txt)
    ctx.fillStyle = 'rgba(0,0,0,0.65)'
    ctx.fillRect(0, c.height - 28, metrics.width + padding * 2, 28)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(txt, padding, c.height - padding)

    setFoto(c.toDataURL('image/jpeg', 0.85))
  }

  async function enviar() {
    if (config.exigir_foto && !foto) {
      setErro('Tire uma foto antes de registrar')
      return
    }
    if (config.exigir_localizacao && !coords) {
      setErro('Aguardando localização GPS...')
      return
    }
    setEnviando(true)
    setErro(null)
    try {
      const resp = await registrarPonto({
        tipo,
        latitude: coords?.latitude ?? 0,
        longitude: coords?.longitude ?? 0,
        precisao_metros: coords?.accuracy,
        fotoBase64: foto ?? '',
      })
      setComprovante(resp)
      setFoto(null)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao registrar ponto')
    } finally {
      setEnviando(false)
    }
  }

  const distancia = coords
    ? distanciaMetros(coords, config.latitude, config.longitude)
    : null
  const dentroGeofence = distancia !== null ? distancia <= config.raio_metros : null

  if (comprovante) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-200 dark:border-emerald-900 px-6 py-5 flex items-center gap-3">
          <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" size={28} />
          <div>
            <p className="text-base font-semibold text-emerald-900 dark:text-emerald-100">
              Ponto registrado com sucesso
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Comprovante eletrônico — Portaria MTP 671/2021
            </p>
          </div>
        </div>
        <div className="p-6 space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">NSR</span><span className="font-mono font-semibold">{comprovante.nsr}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Tipo</span><span className="font-semibold">{TIPO_LABEL[comprovante.tipo as TipoMarcacao] ?? comprovante.tipo}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Data/Hora</span><span className="font-mono">{new Date(comprovante.marcado_em).toLocaleString('pt-BR')}</span></div>
          <div className="flex justify-between gap-2"><span className="text-muted-foreground">Comprovante</span><span className="font-mono text-xs break-all">{comprovante.comprovante}</span></div>
          <div className="flex justify-between gap-2"><span className="text-muted-foreground">Hash SHA-256</span><span className="font-mono text-[10px] break-all">{comprovante.hash}</span></div>
          <button
            onClick={() => { setComprovante(null); setFoto(null) }}
            className="mt-4 w-full h-11 rounded-lg bg-cyan-600 text-white font-semibold text-sm hover:bg-cyan-700 transition flex items-center justify-center gap-2"
          >
            <RefreshCcw size={16} /> Nova marcação
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-border">
        <p className="text-base font-semibold text-foreground">{funcionario.nome}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {funcionario.cargo}{funcionario.matricula ? ` · Matrícula ${funcionario.matricula}` : ''}
        </p>
        <p className="font-mono text-2xl font-bold text-foreground mt-3">
          {agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </p>
        <p className="text-xs text-muted-foreground">
          {agora.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="p-6 space-y-5">
        {/* Tipo */}
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Tipo de marcação
          </label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {(Object.keys(TIPO_LABEL) as TipoMarcacao[]).map((t) => (
              <button
                key={t}
                onClick={() => setTipo(t)}
                className={`h-11 rounded-lg text-sm font-semibold border transition ${
                  tipo === t
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-background text-foreground border-border hover:border-cyan-500'
                }`}
              >
                {TIPO_LABEL[t]}
              </button>
            ))}
          </div>
        </div>

        {/* Câmera / Foto */}
        {config.exigir_foto && (
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Camera size={12} /> Foto biométrica
            </label>
            <div className="mt-2 relative aspect-[4/3] bg-black rounded-lg overflow-hidden">
              {foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={foto} alt="Foto capturada" className="w-full h-full object-cover" />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
            <div className="mt-2 flex gap-2">
              {!foto ? (
                <button
                  onClick={tirarFoto}
                  disabled={!cameraPronta}
                  className="flex-1 h-10 rounded-lg bg-foreground text-background text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Camera size={16} /> {cameraPronta ? 'Capturar foto' : 'Aguardando câmera...'}
                </button>
              ) : (
                <button
                  onClick={() => setFoto(null)}
                  className="flex-1 h-10 rounded-lg bg-muted text-foreground text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <RefreshCcw size={16} /> Refazer foto
                </button>
              )}
            </div>
          </div>
        )}

        {/* GPS */}
        {config.exigir_localizacao && (
          <div className="rounded-lg border border-border p-3 bg-muted/30">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <MapPin size={12} /> Localização
            </p>
            {!coords ? (
              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                <Loader2 size={14} className="animate-spin" /> Obtendo posição GPS...
              </p>
            ) : (
              <div className="mt-2 space-y-1 text-xs font-mono text-foreground">
                <p>Lat: {coords.latitude.toFixed(7)}, Lng: {coords.longitude.toFixed(7)}</p>
                <p className="text-muted-foreground">Precisão ±{Math.round(coords.accuracy)}m</p>
                {distancia !== null && (
                  <p className={dentroGeofence ? 'text-emerald-600' : 'text-red-600'}>
                    Distância do condomínio: {Math.round(distancia)}m
                    {dentroGeofence
                      ? ` (dentro do raio de ${config.raio_metros}m)`
                      : ` — fora do raio (${config.raio_metros}m)`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {erro && (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 p-3 text-sm text-red-700 dark:text-red-200 flex items-start gap-2">
            <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <button
          onClick={enviar}
          disabled={
            enviando ||
            (config.exigir_foto && !foto) ||
            (config.exigir_localizacao && (!coords || !dentroGeofence))
          }
          className="w-full h-12 rounded-lg bg-cyan-600 text-white font-bold text-sm hover:bg-cyan-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {enviando && <Loader2 size={16} className="animate-spin" />}
          {enviando ? 'Registrando...' : `Registrar ${TIPO_LABEL[tipo]}`}
        </button>

        <p className="text-[10px] text-center text-muted-foreground">
          Conforme Portaria MTP nº 671/2021 — registros são imutáveis e auditáveis pela fiscalização do trabalho.
        </p>
      </div>
    </div>
  )
}
