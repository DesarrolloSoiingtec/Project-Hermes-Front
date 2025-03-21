export default [
  {
    title: 'Dashboard',
    to: { name: 'dashboard' },
    icon: { icon: 'ri-home-2-line' },
    permission: 'all', // Siempre será visible para cualquier usuario
  },
  {
    title: 'configuracion',
    icon: { icon: 'ri-settings-3-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Roles y Permisos',
        to: { name: 'rolesPermisos' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_role', // Necesita este permiso para acceder
      },
      {
        title: 'Usuarios',
        to: { name: 'users' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_user', // Necesita este permiso para acceder
      },
      {
        title: 'Empresa',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
    ],
  },
];
