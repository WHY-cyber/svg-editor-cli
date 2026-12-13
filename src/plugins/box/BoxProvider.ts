import { Rect, Text, Value, type ShapeProvider } from '../../application/Public.js';
import { Box } from './Box.js';

export class BoxProvider implements ShapeProvider {
  readonly usage = 'create box <id> <x> <y> <w> <h> "title" [in <containerId>]';
  create(id: string, args: readonly string[]): Box {
    if (args.length !== 5) throw Error('usage: '+this.usage);
    const x=Value.number(args[0]!,'x'), y=Value.number(args[1]!,'y');
    const w=Value.nonnegative(args[2]!,'width'), h=Value.nonnegative(args[3]!,'height');
    const box = new Box(id);
    const rect = new Rect(id+'-rect',x,y,w,h);
    rect.set('fill','#4a90d9');
    box.insert(rect);
    box.insert(new Text(id+'-label',x+Math.min(w/2,20),y+h/2+5,args[4]!));
    return box;
  }
  read(id: string, attrs: ReadonlyMap<string,string>): Box {
    const box = new Box(id);
    for (const [key,value] of attrs) if (key!=='id') box.readAttribute(key,value);
    return box;
  }
}
