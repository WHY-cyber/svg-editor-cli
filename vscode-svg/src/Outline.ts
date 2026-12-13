import { DOMParser, type Element } from '@xmldom/xmldom';

export interface Entry {
  name: string;
  start: number;
  end: number;
  length: number;
  children: Entry[];
}

/** Keep source offsets, not synthesized CLI IDs or normalized geometry. */
export class Outline {
  parse(source: string): Entry[] {
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) return [];
    try {
      const xml = new DOMParser({locator: true, onError: (_level, message) => { throw Error(message); }})
        .parseFromString(source, 'image/svg+xml');
      if (xml.documentElement?.localName !== 'svg') return [];
      const offsets = [0];
      for (const m of source.matchAll(/\r\n|\r|\n/g)) offsets.push(m.index + m[0].length);
      const visit = (node: Element): Entry => {
        const start = offsets[node.lineNumber! - 1]! + node.columnNumber! - 1;
        const tag = node.tagName;
        if (!source.startsWith('<' + tag, start)) throw Error('missing source position');
        const children = Array.from(node.childNodes).filter((x): x is Element => x.nodeType === 1).map(visit);
        const id = node.getAttribute('id');
        // The native selection is the tag. Parent ranges include all descendant selections.
        const length = tag.length;
        return {name: id ? tag + '#' + id : tag, start, length, children,
          end: children.at(-1)?.end ?? start + length + 1};
      };
      return [visit(xml.documentElement)];
    } catch { return []; } // A subsequent edit triggers a fresh parse.
  }
}
