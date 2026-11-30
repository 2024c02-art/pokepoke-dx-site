'use strict';
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,end=-1;
for(let i=objectStart;i<html.length;i++){
 const ch=html[i];
 if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
 if(ch==='"'||ch==="'"){quote=ch;continue;}
 if(ch==='{')depth++;else if(ch==='}'&&--depth===0){end=i;break;}
}
const details=JSON.parse(html.slice(objectStart,end+1));
for(const id of ['A1A-001','A1A-002','A1A-003','A1A-004','A1A-015','A1A-032','A1A-063','A1A-066']){
 console.log('SCHEMA_SAMPLE '+id+' '+JSON.stringify(details[id]));
}
