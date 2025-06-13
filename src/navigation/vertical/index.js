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
        title: 'Usuarios',
        to: { name: 'users' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_user', // Necesita este permiso para acceder
      },
      {
        title: 'SQL',
        to: { name: 'sql' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'all', // Necesita este permiso para acceder
      },
      {
        title: 'Compañia',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
      {
        title: 'Sucursales',
        to: { name: 'sucursales' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_branch', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Servicios Médicos',
    icon: { icon: 'ri-health-book-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Especialidades',
        to: { name: 'especialidades' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_specialty', // Necesita este permiso para acceder
      },
      {
        title: 'Concepto Servicio',
        to: { name: 'concepto-servicio' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_service_concepts', // Necesita este permiso para acceder
      },
      {
        title: 'Servicios',
        to: { name: 'servicios' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_services', // Necesita este permiso para acceder
      },
      {
        title: 'Convenios',
        to: { name: 'contratos' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_apb', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Siau',
    icon: { icon: 'ri-user-add-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Capacitados',
        to: { name: 'capacitados' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_sanctioned', // Necesita este permiso para acceder
      },
      {
        title: 'Parametros',
        to: { name: 'parametros' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_siau_parameter', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Reportes',
    icon: { icon: 'ri-folder-chart-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Reportes Siau',
        to: { name: 'reportes-siau' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_siau_report', // Necesita este permiso para acceder
      },
      {
        title: 'Reportes Siau - Graficos',
        to: { name: 'reportes-siau-graficos' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_siau_report', // Necesita este permiso para acceder
      },
      {
        title: 'Reportes - PQRS',
        to: { name: 'reportes-siau-pqrs' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_siau_report', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'PQRS',
    icon: { icon: 'ri-file-user-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Consultas',
        to: { name: 'comicsoon' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_comic_soon', // Necesita este permiso para acceder
      },
    ],
  },
];
