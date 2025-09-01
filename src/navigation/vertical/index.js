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
    title: 'Redactar',
    to: { name: 'correos' },
    icon: { icon: 'ri-edit-box-line' },
    permission: 'all', // Necesita este permiso para acceder
  },
  {
    title: 'Actividad',
    icon: { icon: 'ri-send-plane-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Destinatarios',
        to: { name: 'destinatarios' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      }
    ],
  },
  {
    title: 'Configuracion',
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
        icon: { icon: 'ri-circle-fill' },
        permission: 'all', // Necesita este permiso para acceder
      },
      {
        title: 'Empresa',
        to: { name: 'empresa' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
      {
        title: 'Conección',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
      {
        title: 'Facturación',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Autenticación',
    icon: { icon: 'ri-id-card-line' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Usuarios',
        to: { name: 'usuarios' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_user', // Necesita este permiso para acceder
      },
      {
        title: 'Roles y Permisos',
        to: { name: 'rolesPermisos' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_role', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Reportes',
    icon: { icon: 'ri-folder-chart-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Reporte de envíos',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
      {
        title: 'Reporte facturación',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
      {
        title: 'Reporte estadístico',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Almacenamiento',
    icon: { icon: 'ri-database-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Archivos',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
      {
        title: 'Plantillas',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      }
    ],
  }
];
