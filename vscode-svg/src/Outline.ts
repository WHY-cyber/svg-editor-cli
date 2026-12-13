import { DOMParser, type Element } from '@xmldom/xmldom';

export interface Entry {
  name: string;
  start: number;
  end: number;
  length: number;
  children: Entry[];
}

/** The XML parser owns structure and IDs. Measure ranges in the original UTF-16 text. */
export class Outline {
  parse(source: string): Entry[] {
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) return [];
    try {
      const xml = new DOMParser({onError: (_level, message) => { throw Error(message); }})
        .parseFromString(source.replace(/^\uFEFF/, ''), 'image/svg+xml');
      if (xml.documentElement?.localName !== 'svg') return [];
      // The DOM normalizes line endings and has no closing-tag locations. Skip comments,
      // CDATA and processing instructions, and keep quoted '>' inside a single tag.
      const tokens = source.matchAll(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<(?:[^"'<>]|"[^"]*"|'[^']*')+>/g);
      const tagToken = () => {
        for (const token of tokens) {
          if (!/^<[!?]/.test(token[0])) return token;
        }
        throw Error('missing tag');
      };
      const visit = (node: Element): Entry => {
        const open = tagToken(), tag = node.tagName;
        if (!open[0].startsWith('<' + tag)) throw Error('missing source position');
        const children = Array.from(node.childNodes).filter((x): x is Element => x.nodeType === 1).map(visit);
        const last = open[0].endsWith('/>') ? open : tagToken();
        if (last !== open && !last[0].startsWith('</' + tag)) throw Error('missing closing tag');
        const id = node.getAttribute('id');
        return {name: id ? tag + '#' + id : tag, start: open.index, length: tag.length,
          end: last.index + last[0].length, children};
      };
      return [visit(xml.documentElement)];
    } catch { return []; } // A subsequent edit triggers a fresh parse.
  }
}
