export const TAB_TO_PATH = {
  'My Beats': '/my-beats',
  'Plan Visits': '/plan-visits',
  'Orders': '/orders',
  'Beats': '/beats',
  'Outlets': '/outlets',
  'Territories': '/territories',
  'Visitor Attendance': '/visitor-attendance',
  'Register User': '/register-user',
  'Products': '/products',
  'Promoters': '/promoters',
  'Get your Retailers': '/promoters/retailers',
  'Retailers': '/retailers',
  'Know your shops': '/retailers/shops',
  'My Profile': '/profile',
};

const PATH_TO_TAB = Object.fromEntries(
  Object.entries(TAB_TO_PATH).map(([tab, path]) => [path, tab]),
);

export function getDefaultPath(currentUser) {
  const role = currentUser?.role;
  const isFieldUser = role === 'PROMOTER' || role === 'SALES_REPRESENTATIVE';
  const canViewMyBeats = isFieldUser || role === 'SUPERVISOR';
  return canViewMyBeats ? '/my-beats' : '/products';
}

export function getTabNameFromPath(pathname) {
  return PATH_TO_TAB[pathname] || 'Dashboard';
}
