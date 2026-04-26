/**
 * Renderizador markdown leve, sem dependências externas.
 * Cobre o suficiente para posts do blog: headings, parágrafos, listas (ul/ol),
 * bold/italic, código inline, blocos de código, blockquotes, links e imagens.
 */

function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function inline(s: string): string {
  let out = s
  // imagens ![alt](url)
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]+)")?\)/g, (_m, alt, src) => {
    return `<img src="${src}" alt="${escapeHtml(alt)}" loading="lazy" class="rounded-xl my-6 w-full" />`
  })
  // links [texto](url)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]+)")?\)/g, (_m, txt, href) => {
    const ext = /^https?:\/\//.test(href) && !href.includes('condoos')
    return `<a href="${href}" ${ext ? 'target="_blank" rel="noopener nofollow"' : ''} class="text-blue-600 underline hover:text-blue-700">${txt}</a>`
  })
  // bold **txt**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  // italic _txt_  ou *txt*
  out = out.replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, '$1<em>$2</em>')
  // code inline `txt`
  out = out.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-gray-100 text-sm">$1</code>')
  return out
}

export function renderMarkdown(md: string): string {
  const lines = md.split(/\r?\n/)
  const html: string[] = []
  let i = 0
  let inUl = false
  let inOl = false
  let inCode = false
  let codeBuf: string[] = []
  let inQuote = false

  const flushUl = () => {
    if (inUl) {
      html.push('</ul>')
      inUl = false
    }
  }
  const flushOl = () => {
    if (inOl) {
      html.push('</ol>')
      inOl = false
    }
  }
  const flushQuote = () => {
    if (inQuote) {
      html.push('</blockquote>')
      inQuote = false
    }
  }

  while (i < lines.length) {
    const raw = lines[i]
    const line = raw ?? ''

    // bloco de código ```
    if (line.trim().startsWith('```')) {
      if (!inCode) {
        flushUl()
        flushOl()
        flushQuote()
        inCode = true
        codeBuf = []
      } else {
        html.push(
          `<pre class="my-6 rounded-xl bg-gray-900 text-gray-100 p-4 overflow-x-auto text-sm"><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`
        )
        inCode = false
      }
      i++
      continue
    }
    if (inCode) {
      codeBuf.push(line)
      i++
      continue
    }

    // headings
    const h = line.match(/^(#{1,6})\s+(.+)$/)
    if (h) {
      flushUl()
      flushOl()
      flushQuote()
      const level = h[1].length
      const cls =
        level === 1
          ? 'text-3xl md:text-4xl font-bold mt-10 mb-4 text-gray-900'
          : level === 2
            ? 'text-2xl md:text-3xl font-bold mt-10 mb-3 text-gray-900'
            : level === 3
              ? 'text-xl md:text-2xl font-semibold mt-8 mb-2 text-gray-900'
              : 'text-lg font-semibold mt-6 mb-2 text-gray-900'
      html.push(`<h${level} class="${cls}">${inline(h[2])}</h${level}>`)
      i++
      continue
    }

    // blockquote
    if (line.startsWith('> ')) {
      flushUl()
      flushOl()
      if (!inQuote) {
        html.push(
          '<blockquote class="my-6 border-l-4 border-blue-500 bg-blue-50 px-5 py-3 italic text-gray-700">'
        )
        inQuote = true
      }
      html.push(`<p>${inline(line.slice(2))}</p>`)
      i++
      continue
    } else {
      flushQuote()
    }

    // lista ordenada
    const ol = line.match(/^\s*(\d+)\.\s+(.*)$/)
    if (ol) {
      flushUl()
      if (!inOl) {
        html.push('<ol class="list-decimal pl-6 my-4 space-y-2 text-gray-700">')
        inOl = true
      }
      html.push(`<li>${inline(ol[2])}</li>`)
      i++
      continue
    }

    // lista não-ordenada
    const ul = line.match(/^\s*[-*]\s+(.*)$/)
    if (ul) {
      flushOl()
      if (!inUl) {
        html.push('<ul class="list-disc pl-6 my-4 space-y-2 text-gray-700">')
        inUl = true
      }
      html.push(`<li>${inline(ul[1])}</li>`)
      i++
      continue
    }

    flushUl()
    flushOl()

    // parágrafo (junta linhas até linha vazia)
    if (line.trim()) {
      const para: string[] = [line]
      while (i + 1 < lines.length && lines[i + 1].trim() && !/^(#{1,6}\s|>\s|\d+\.\s|[-*]\s|```)/.test(lines[i + 1])) {
        para.push(lines[++i])
      }
      html.push(`<p class="my-4 leading-relaxed text-gray-700">${inline(para.join(' '))}</p>`)
    }
    i++
  }

  flushUl()
  flushOl()
  flushQuote()
  return html.join('\n')
}
