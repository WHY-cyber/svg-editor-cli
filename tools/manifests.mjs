import { copyFileSync, readdirSync, existsSync } from 'node:fs';
for (const name of readdirSync('src/plugins')) {
  const path = 'plugins/'+name+'/package.json';
  if (existsSync('src/'+path)) copyFileSync('src/'+path,'dist/'+path);
}
