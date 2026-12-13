export interface Directory {
  cwd(): string;
  entries(path: string): readonly {name:string; directory:boolean}[];
}
