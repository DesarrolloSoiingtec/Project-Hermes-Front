export const COOKIE_MAX_AGE_1_YEAR = 365 * 24 * 60 * 60

export const PERMISOS = [
    {
      name: 'Dashboard',
      permisos: [{
        name: 'Listar',
        permiso: 'all',
      }],
    },
    {
      name: 'Roles y Permisos',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_role'
        },
        {
            name: 'Registrar',
            permiso: 'create_role'
        },
        {
            name: 'Editar',
            permiso: 'edit_role'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_role'
        }
      ]
    },
    {
      name: 'Usuarios',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_user'
        },
        {
            name: 'Registrar',
            permiso: 'create_user'
        },
        {
            name: 'Editar',
            permiso: 'edit_user'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_user'
        }
      ]
    },
    {
      name: 'company',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_company'
        },
        {
            name: 'Registrar',
            permiso: 'create_company'
        },
        {
            name: 'Editar',
            permiso: 'edit_company'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_company'
        }
      ]
    },
]