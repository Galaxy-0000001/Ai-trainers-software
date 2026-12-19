/** Where each kind of user lands after logging in. */
export function homePathFor(user) {
  if (!user) return '/login';
  return { admin: '/admin/dashboard', trainer: '/my-profile', lead: '/lead/home' }[user.role] ?? '/login';
}
