const fs=require('node:fs');
const path=require('node:path');
const {validateSets}=require('../data/validator.js');
const root=path.resolve(__dirname,'..');
const dir=path.join(root,'data','sets');
let files=[];
try{files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort();}catch(e){console.error('data/sets 폴더를 읽을 수 없습니다:',e.message);process.exit(1);}
if(!files.length){console.error('data/sets/*.json 세트가 없습니다.');process.exit(1);}
const sets=[];let parseErrors=[];
for(const file of files){try{sets.push(JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')));}catch(e){parseErrors.push(`${file}: JSON 파싱 실패 — ${e.message}`);}}
const result=validateSets(sets);
const errs=[...parseErrors,...result.errors];
if(errs.length){console.error('검증 실패. bundle.js는 생성하거나 변경하지 않았습니다.');for(const e of errs)console.error('- '+e);process.exit(1);}
const out=path.join(root,'data','bundle.js');
const temp=out+'.tmp';
const body='window.CBT_BUNDLED_SETS = '+JSON.stringify(sets)+';\n';
try{fs.writeFileSync(temp,body,{encoding:'utf8',flag:'w'});fs.renameSync(temp,out);}catch(e){try{fs.unlinkSync(temp);}catch{}console.error('bundle.js 기록 실패:',e.message);process.exit(1);}
console.log(`검증 성공: ${files.length}개 세트, ${sets.reduce((n,s)=>n+s.questions.length,0)}문항 → data/bundle.js`);
