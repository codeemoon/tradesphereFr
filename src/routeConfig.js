export const TAB_TO_PATH = {
  'Dashboard': '/dashboard',
  'My Beats': '/my-beats',
  'Plan Visits': '/plan-visits',
  'Activities': '/activities',
  'Orders': '/orders',
  'Beats': '/beats',
  'Outlets': '/outlets',
  'Territories': '/territories',
  'Warehouses': '/warehouses',
  'Distributors': '/distributors',
  'Visitor Attendance': '/visitor-attendance',
  'Register User': '/register-user',
  'Bulk Upload': '/bulk-upload',
  'Products': '/products',
  'Brands': '/products/brands',
  'Categories': '/products/categories',
  'Packaging': '/products/packaging',
  'Schemes': '/schemes',
  'My Profile': '/profile',
};

const PATH_TO_TAB = Object.fromEntries(
  Object.entries(TAB_TO_PATH).map(([tab, path]) => [path, tab]),
);

export function getDefaultPath(currentUser) {
  const role = currentUser?.role;
  const isFieldUser = role === 'PROMOTER' || role === 'SALES_REPRESENTATIVE';
  const canViewMyBeats = isFieldUser || role === 'SUPERVISOR';
  if (canViewMyBeats) return '/my-beats';
  if (role === 'ADMIN') return '/dashboard';
  return '/orders';
}

export function getTabNameFromPath(pathname) {
  return PATH_TO_TAB[pathname] || 'Dashboard';
}
