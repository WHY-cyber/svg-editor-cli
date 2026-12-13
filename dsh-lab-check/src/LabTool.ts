import { LabCheck } from './LabCheck.js';

export class LabTool {
  constructor(private readonly checker: LabCheck) {}
  definition() {
    const checker=this.checker;
    return {
      name:'lab_check',
      description:'只读核对启动目录中的课程项目交付材料，逐项列出缺失证据。无参数。',
      parameters:{type:'object',properties:{},additionalProperties:false},
      output:{schema:{type:'string'},render:(_args:unknown,value:string)=>[{type:'text',text:value}]},
      async execute(_args: unknown, exec: {signal:AbortSignal}): Promise<string> {
        exec.signal.throwIfAborted();
        return checker.run();
      }
    };
  }
}
