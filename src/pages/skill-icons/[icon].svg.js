import { icons } from '@iconify-json/devicon';
import { iconName, skillGroups } from '../../skills.js';

// Export only the used logos, keeping the full Devicon library out of the client.
export function getStaticPaths() {
  const names = new Set(skillGroups.flatMap(group => group.skills.map(([name]) => iconName(name))));
  return [...names].filter(icon => icons.icons[icon]).map(icon => ({ params: { icon } }));
}

export function GET({ params }) {
  const icon = icons.icons[params.icon];
  const viewBox = `0 0 ${icon.width ?? icons.width} ${icon.height ?? icons.height}`;
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}">${icon.body}</svg>`, {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
}
