export interface SidebarItem {
  label: string;
  route: string;
  icon: string;
  adminOnly?: boolean;
}

export const ADMIN_SIDEBAR: SidebarItem[] = [
  { label: 'Mis campeonatos',     icon: 'trophy', route: '/menu1/campeonatos' },
  { label: 'Lista de equipos',    icon: 'list',   route: '/menu1/equipos' },
  { label: 'Lista de jugadores',  icon: 'people', route: '/menu1/jugadores' },
  { label: 'Gestión de usuarios', icon: 'person', route: '/menu1/usuarios', adminOnly: true },
  { label: 'Campeonatos favoritos', icon: 'star', route: '/menu1/favoritos' },
];

export const CHAMPIONSHIP_SIDEBAR: SidebarItem[] = [
  { label: 'Inicio',        icon: 'house', route: '/menu2/inicio' },
  { label: 'Clasificación', icon: 'trophy', route: '/menu2/clasificacion' },
];