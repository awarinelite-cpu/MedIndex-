// Roles stored in admins/{email}.role
//   'admin'    — full admin: everything, incl. creating sub-admins and deleting admin accounts
//   'subadmin' — all admin functions EXCEPT deleting admin accounts or creating sub-admins
export const isAnyAdminRole = (role) => role === 'admin' || role === 'subadmin';
export const isSuperAdminRole = (role) => role === 'admin';
