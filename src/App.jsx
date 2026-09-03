// Compatibility entry retained for React-aware tooling. The production entry is
// intentionally DOM-first in main.jsx so the puzzle board has no framework-only
// boot dependency.
export function SettingsPage(){
  return { name:'SettingsPage', description:'Prism Shift appearance and sound preferences' };
}
export default function App(){
  return null;
}
