/**
 * Wrapper Resend com fallback de log no console.
 * Se RESEND_API_KEY não estiver configurada, apenas loga e retorna o link.
 */

interface SendEmailParams {
  to: string
  subject: string
  html: string
}

interface SendEmailResult {
  ok: boolean
  delivered: boolean // true = enviado de fato; false = só logado (modo dev)
  error?: string
}

export async function sendEmail({ to, subject, html }: SendEmailParams): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_EMAIL ?? 'noreply@condoos.com.br'

  if (!apiKey) {
    console.log('═══════════════════════════════════════════════════════')
    console.log('📧 [DEV — RESEND_API_KEY não configurada] E-mail simulado:')
    console.log('   Para:', to)
    console.log('   Assunto:', subject)
    console.log('   HTML (primeiros 500 caracteres):')
    console.log('   ', html.slice(0, 500))
    console.log('═══════════════════════════════════════════════════════')
    return { ok: true, delivered: false }
  }

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, html }),
    })
    if (!resp.ok) {
      const text = await resp.text()
      return { ok: false, delivered: false, error: text }
    }
    return { ok: true, delivered: true }
  } catch (e) {
    return {
      ok: false,
      delivered: false,
      error: e instanceof Error ? e.message : 'Erro desconhecido',
    }
  }
}

export function emailTemplateConvite(params: {
  condominio: string
  convidador: string
  link: string
  mensagem?: string
}) {
  const { condominio, convidador, link, mensagem } = params
  return `<!doctype html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f3f4f6;padding:24px;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;border:1px solid #e5e7eb">
    <h1 style="margin:0 0 8px;font-size:20px;color:#111827;">Convite para administrar um condomínio</h1>
    <p style="color:#4b5563;font-size:14px;line-height:1.6;margin:16px 0">
      Olá! Você foi convidado(a) por <strong>${convidador}</strong> para administrar o condomínio
      <strong>${condominio}</strong> no CondoOS.
    </p>
    ${mensagem ? `<div style="background:#f9fafb;border-left:3px solid #3b82f6;padding:12px 16px;margin:16px 0;color:#374151;font-size:14px">${mensagem}</div>` : ''}
    <a href="${link}" style="display:inline-block;background:#2563eb;color:#fff;font-weight:600;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;margin:16px 0">
      Aceitar convite
    </a>
    <p style="color:#6b7280;font-size:12px;margin-top:24px">
      Se o botão não funcionar, copie e cole este link no navegador:<br>
      <span style="font-family:monospace;font-size:11px;color:#374151;word-break:break-all">${link}</span>
    </p>
    <p style="color:#9ca3af;font-size:11px;margin-top:32px;border-top:1px solid #e5e7eb;padding-top:16px">
      Este convite expira em 7 dias. Se você não esperava receber este e-mail, pode ignorá-lo.<br>
      CondoOS — Gestão condominial inteligente
    </p>
  </div>
</body></html>`
}
