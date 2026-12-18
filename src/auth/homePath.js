/** Where each kind of user lands after logging in. */
export function homePathFor(user) {
  if (!user) return '/login';
  return user.role === 'admin' ? '/admin/dashboard' : '/my-profile';
}
