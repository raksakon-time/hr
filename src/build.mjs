// สร้าง index.html (ใช้งานจริง) จาก src/index.src.html
// แปลง JSX ล่วงหน้า (เดิมให้ Babel แปลงในเบราว์เซอร์ทุกครั้งที่เปิดแอป ช้า 1-5 วินาที) และตัดคอมเมนต์
// ห้ามบีบโค้ดเป็นบรรทัดเดียว: Apps Script ตัดบรรทัดที่ยาวมากทิ้ง (หน้าเว็บใน Apps Script ว่างเปล่า)
// วิธีใช้: node src/build.mjs   (ต้องมี esbuild)  · แก้โค้ดที่ src/index.src.html เท่านั้น แล้วสร้างใหม่
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const esbuild = require(process.env.ESBUILD || '/opt/npm-tools/node_modules/esbuild');
const dir = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(dir, 'index.src.html'), 'utf8');
const re = /<script type="text\/babel" data-presets="react">([\s\S]*?)<\/script>/g;
let n = 0;
const out = src.replace(re, (_, code) => {
  n++;
  const r = esbuild.transformSync(code, { loader: 'jsx', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', target: 'es2020', legalComments: 'none', charset: 'utf8' });
  if (/<\/script/i.test(r.code)) throw new Error('compiled code contains </script');
  return '<script>' + r.code + '</script>';
});
if (!n) throw new Error('no babel scripts found');
const banner = '<!-- สร้างจาก src/index.src.html ด้วย src/build.mjs — อย่าแก้ไฟล์นี้โดยตรง -->\n';
fs.writeFileSync(path.join(dir, '..', 'index.html'), out.replace(/^<!DOCTYPE html>\n?/i, m => m + banner));
console.log('built', n, 'scripts,', Math.round(out.length / 1024), 'KB');
