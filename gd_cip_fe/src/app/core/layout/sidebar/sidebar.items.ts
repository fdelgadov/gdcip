export interface SidebarItem {
  label: string;
  route: string;
  icon: string;
  adminOnly?: boolean;
}

export const ROOT = '/home'

export const ADMIN_SIDEBAR: SidebarItem[] = [
  { label: 'Mis campeonatos',     icon: 'trophy', route: `${ROOT}/campeonatos` },
  { label: 'Lista de equipos',    icon: 'list',   route: `${ROOT}/equipos` },
  { label: 'Lista de jugadores',  icon: 'people', route: `${ROOT}/jugadores` },
  { label: 'Gestión de usuarios', icon: 'person', route: `${ROOT}/usuarios`, adminOnly: true },
  { label: 'Campeonatos favoritos', icon: 'star', route: `${ROOT}/favoritos` },
];

export const CHAMPIONSHIP_SIDEBAR: SidebarItem[] = [
  { label: 'Inicio',        icon: 'house', route: '/menu2/inicio' },
  { label: 'Clasificación', icon: 'trophy', route: '/menu2/clasificacion' },
];