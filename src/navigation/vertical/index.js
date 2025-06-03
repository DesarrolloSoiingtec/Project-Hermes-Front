export default [
  {
    title: 'Dashboard',
    to: { name: 'dashboard' },
    icon: { icon: 'ri-home-2-line' },
    permission: 'all', // Siempre será visible para cualquier usuario
  },
  // {
  //   title: 'Consola',
  //   to: { name: 'consola' },
  //   icon: { icon: 'ri-terminal-box-fill' },
  //   permission: 'all', // Necesita este permiso para acceder
  // },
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
        title: 'SQL',
        to: { name: 'sql' },
        icon: { icon: 'ri-terminal-box-line' },
        permission: 'all', // Necesita este permiso para acceder
      },
      {
        title: 'Usuarios',
        to: { name: 'users' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_user', // Necesita este permiso para acceder
      },
      {
        title: 'Compañia',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
      {
        title: 'sucursales',
        to: { name: 'sucursales' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_branch', // Necesita este permiso para acceder
      },
      {
        title: 'especialidades',
        to: { name: 'especialidades' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_specialty', // Necesita este permiso para acceder
      },
      {
        title: 'concepto-servicio',
        to: { name: 'concepto-servicio' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_service_concepts', // Necesita este permiso para acceder
      },
      {
        title: 'servicios',
        to: { name: 'servicios' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_services', // Necesita este permiso para acceder
      },
      {
        title: 'convenios',
        to: { name: 'contratos' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_apb', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'siau',
    icon: { icon: 'ri-user-add-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Capacitados',
        to: { name: 'capacitados' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_sanctioned', // Necesita este permiso para acceder
      },
      {
        title: 'parametros',
        to: { name: 'parametros' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_siau_parameter', // Necesita este permiso para acceder
      },
      {
        title: 'reportes',
        to: { name: 'reportes' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_siau_report', // Necesita este permiso para acceder
      },
    ],
  },
];
