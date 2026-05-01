// message-formatter.service.ts
import { Injectable, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import TurndownService from 'turndown';

@Injectable({ providedIn: 'root' })
export class MessageFormatterService {
  private td = new TurndownService({
    emDelimiter: '_', // _cursiva_
    strongDelimiter: '*', // *negrita*
    bulletListMarker: '-' // - item
  });

  constructor(private sanitizer: DomSanitizer) {
    // Encabezados → línea en negrita (H1/H2 en MAYÚS)
    this.td.addRule('headingWhatsApp', {
      filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      replacement: (content, node: any) => {
        const lvl = Number(node.nodeName[1]) || 1;
        const txt = (content || '').trim();
        return (lvl <= 2 ? `*${txt.toUpperCase()}*` : `*${txt}*`) + '\n\n';
      }
    });

    // Tachado
    this.td.addRule('strike', {
      filter: ['s', 'del'],
      replacement: (content) => (content ? `~${content}~` : '')
    });

    // Subrayado (no existe en WhatsApp) → texto plano
    this.td.addRule('underline', {
      filter: 'u',
      replacement: (content) => content
    });

    // Código inline
    this.td.addRule('codeInline', {
      filter: (node, opts) =>
        node.nodeName === 'CODE' && node.parentElement?.nodeName !== 'PRE',
      replacement: (content) => (content ? '`' + content + '`' : '')
    });

    // Bloque de código (WhatsApp no tiene ``` real; usamos una línea monoespaciada)
    this.td.addRule('codeBlock', {
      filter: 'pre',
      replacement: (content) => '\n`' + (content || '').trim() + '`\n\n'
    });

    // Saltos de línea duros
    this.td.addRule('br', {
      filter: 'br',
      replacement: () => '\n'
    });

    // Enlaces → "texto (URL)"
    this.td.addRule('linkWhatsApp', {
      filter: 'a',
      replacement: (content, node: any) => {
        const href = node.getAttribute('href') || '';
        const text = (content || '').trim() || href;
        return href ? `${text} (${href})` : text;
      }
    });

    // Imágenes (WhatsApp no inlinea) → nota
    this.td.addRule('image', {
      filter: 'img',
      replacement: (_content, node: any) => {
        const alt = node.getAttribute('alt') || '';
        const src = node.getAttribute('src') || '';
        return (alt ? `[${alt}] ` : '') + (src ? `(${src})` : '');
      }
    });
  }

  toWhatsApp(html: string): string {
    if (!html) return '';
    let out = this.td.turndown(html);
    return out
      .replace(/\u00A0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  sanitizeHtml(html: string): string {
    return this.sanitizer.sanitize(SecurityContext.HTML, html) || '';
  }
}
