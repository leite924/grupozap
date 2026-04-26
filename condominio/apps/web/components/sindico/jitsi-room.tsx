'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { Mic, Square, Loader2 } from 'lucide-react'
import { encerrarReuniao, uploadAudioEProcessar } from '@/lib/actions/reunioes'

declare global {
  interface Window {
    JitsiMeetExternalAPI: any
  }
}

interface Props {
  gravacaoId: string
  salaJitsi: string
  jitsiDomain?: string
  userName: string
  isModerator?: boolean
}

export function JitsiRoom({
  gravacaoId,
  salaJitsi,
  jitsiDomain = 'meet.jit.si',
  userName,
  isModerator = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const apiRef = useRef<any>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const [scriptLoaded, setScriptLoaded] = useState(false)
  const [recording, setRecording] = useState(false)
  const [encerrado, setEncerrado] = useState(false)
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!scriptLoaded || !containerRef.current) return
    const api = new window.JitsiMeetExternalAPI(jitsiDomain, {
      roomName: salaJitsi,
      parentNode: containerRef.current,
      width: '100%',
      height: 600,
      userInfo: { displayName: userName },
      configOverwrite: {
        prejoinPageEnabled: false,
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        disableDeepLinking: true,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone',
          'camera',
          'fullscreen',
          'fodeviceselection',
          'hangup',
          'profile',
          'chat',
          'settings',
          'raisehand',
          'videoquality',
          'tileview',
        ],
      },
    })
    apiRef.current = api

    api.addListener('readyToClose', () => {
      void encerrar()
    })

    return () => {
      try {
        api.dispose()
      } catch {}
    }
  }, [scriptLoaded, salaJitsi, jitsiDomain, userName])

  async function iniciarGravacao() {
    if (!isModerator) return
    setErro(null)
    try {
      // Captura o áudio do microfone (em produção, usaria getDisplayMedia para capturar a sala)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      chunksRef.current = []
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      mr.start(1000)
      mediaRecorderRef.current = mr
      setRecording(true)
    } catch (e) {
      setErro('Não foi possível acessar o microfone')
    }
  }

  async function pararEEnviar() {
    if (!mediaRecorderRef.current) return
    setProcessando(true)
    setRecording(false)
    setErro(null)

    return new Promise<void>((resolve) => {
      mediaRecorderRef.current!.onstop = async () => {
        try {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
          const reader = new FileReader()
          reader.onloadend = async () => {
            try {
              const base64 = reader.result as string
              await uploadAudioEProcessar({
                gravacao_id: gravacaoId,
                audioBase64: base64,
                contentType: 'audio/webm',
              })
            } catch (e) {
              setErro(e instanceof Error ? e.message : 'Erro ao processar')
            } finally {
              setProcessando(false)
              streamRef.current?.getTracks().forEach((t) => t.stop())
              resolve()
            }
          }
          reader.readAsDataURL(blob)
        } catch (e) {
          setErro(e instanceof Error ? e.message : 'Erro')
          setProcessando(false)
          resolve()
        }
      }
      mediaRecorderRef.current!.stop()
    })
  }

  async function encerrar() {
    if (recording) await pararEEnviar()
    try {
      await encerrarReuniao({ gravacao_id: gravacaoId })
    } catch {}
    setEncerrado(true)
  }

  if (encerrado) {
    return (
      <div className="bg-card rounded-xl border border-border p-6 text-center">
        <p className="text-base font-semibold text-foreground mb-1">Reunião encerrada</p>
        <p className="text-sm text-muted-foreground">
          Em alguns minutos a transcrição e a ata gerada por IA estarão disponíveis.
        </p>
      </div>
    )
  }

  return (
    <>
      <Script
        src={`https://${jitsiDomain}/external_api.js`}
        onLoad={() => setScriptLoaded(true)}
        strategy="afterInteractive"
      />

      <div className="space-y-4">
        {isModerator && (
          <div className="flex flex-wrap items-center gap-2 p-3 bg-card rounded-xl border border-border">
            {!recording ? (
              <button
                onClick={iniciarGravacao}
                disabled={processando}
                className="h-10 px-4 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 flex items-center gap-2 disabled:opacity-50"
              >
                <Mic size={14} /> Iniciar gravação para ata IA
              </button>
            ) : (
              <button
                onClick={pararEEnviar}
                className="h-10 px-4 rounded-lg bg-foreground text-background text-sm font-bold flex items-center gap-2"
              >
                <Square size={14} className="animate-pulse" /> Parar e processar
              </button>
            )}
            {processando && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Loader2 size={12} className="animate-spin" /> Enviando para Whisper + LLM...
              </span>
            )}
            <button
              onClick={encerrar}
              className="h-10 px-4 rounded-lg border border-border bg-background text-foreground text-sm font-semibold ml-auto"
            >
              Encerrar reunião
            </button>
          </div>
        )}

        {erro && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        <div ref={containerRef} className="bg-black rounded-xl overflow-hidden" />

        <p className="text-[10px] text-muted-foreground">
          Vídeo via Jitsi Meet (open source). A gravação para ata captura o áudio do seu microfone
          local — para uma reunião híbrida, todos os falantes devem estar audíveis no seu microfone
          ou use uma conferência mista (presencial + virtual).
        </p>
      </div>
    </>
  )
}
