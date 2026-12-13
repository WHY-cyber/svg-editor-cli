import { LabCheck } from './LabCheck.js';
import { LabTool } from './LabTool.js';

interface Host { tools: {register(definition: ReturnType<LabTool['definition']>): void} }
export const inject = ['tools'];
export function apply(ctx: Host): void {
  ctx.tools.register(new LabTool(new LabCheck(process.cwd())).definition());
}
