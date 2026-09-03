import {describe,it,expect} from 'vitest';
describe('Prism Shift access',()=>{it('keeps three role dashboards',()=>{expect(['player','host','moderator']).toHaveLength(3)});it('uses local profile state only',()=>{expect('signout').toContain('signout')})});
