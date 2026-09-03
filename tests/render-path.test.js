import { describe, it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
describe('Prism Shift delivery checks',()=>{it('has a direct browser entry point and settings component',async()=>{const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8');expect(main).toContain('function login()');expect(app).toContain('SettingsPage');})});
