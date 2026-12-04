// Turns an assistant reply into safe pieces: plain text and links to our own
// pages (or tel:/sms:). Any other link stays plain text. No HTML is ever used.
export type Piece = { text: string; href?: string };

const ALLOWED = /^(\/(book|quote|pricing|residential|commercial|areas|faq|contact|manage|about|reviews)\/?([a-z0-9-]+\/?)?|tel:\+?[0-9]+|sms:\+?[0-9]+)$/i;

export function toPieces(reply: string): Piece[] {
  const out: Piece[] = [];
  const re = /\[([^\]\n]{1,80})\]\(([^)\s]{1,120})\)/g;
  const text = reply.replace(/\*\*(.+?)\*\*/g, "$1"); // drop bold markers
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    const [, label, href] = m;
    out.push(ALLOWED.test(href) ? { text: label, href: href.startsWith("/") && !href.endsWith("/") ? `${href}/` : href } : { text: label });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
