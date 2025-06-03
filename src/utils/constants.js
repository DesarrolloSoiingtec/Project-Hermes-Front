export const COOKIE_MAX_AGE_1_YEAR = 365 * 24 * 60 * 60

export const PERMISOS = [
    // {
    //   name: 'Dashboard',
    //   permisos: [{
    //     name: 'Listar',
    //     permiso: 'all',
    //   }],
    // },
    {
      name: 'perfil',
      permisos: [{
        name: 'Listar',
        permiso: 'view_profile',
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
      name: 'compañia',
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
      ]
    },
    {
      name: 'sucursales',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_branch'
        },
        {
            name: 'Registrar',
            permiso: 'create_branch'
        },
        {
            name: 'Editar',
            permiso: 'edit_branch'
        },
      ]
    },
    {
      name: 'siau - sancionados',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_sanctioned'
        },
        {
            name: 'Registrar',
            permiso: 'create_sanctioned'
        },
        {
            name: 'Editar',
            permiso: 'edit_sanctioned'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_sanctioned'
        }
      ]
    },
    {
      name: 'siau - parametros',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_siau_parameter'
        },
        {
            name: 'Registrar',
            permiso: 'create_siau_parameter'
        },
        {
            name: 'Editar',
            permiso: 'edit_siau_parameter'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_siau_parameter'
        }
      ]
    },
    {
      name: 'siau - reportes',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_siau_report'
        },
        {
            name: 'Registrar',
            permiso: 'create_siau_report'
        },
        {
            name: 'Editar',
            permiso: 'edit_siau_report'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_siau_report'
        }
      ]
    },
    {
      name: 'specialty',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_specialty'
        },
        {
            name: 'Registrar',
            permiso: 'create_specialty'
        },
        {
            name: 'Editar',
            permiso: 'edit_specialty'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_specialty'
        }
      ]
    },
    {
      name: 'services',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_services'
        },
        {
            name: 'Registrar',
            permiso: 'create_services'
        },
        {
            name: 'Editar',
            permiso: 'edit_services'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_services'
        }
      ]
    },
    {
      name: 'service_concepts',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_service_concepts'
        },
        {
            name: 'Registrar',
            permiso: 'create_service_concepts'
        },
        {
            name: 'Editar',
            permiso: 'edit_service_concepts'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_service_concepts'
        }
      ]
    },
    {
      name: 'contratos',
      permisos: [
        {
          name: 'Listar APB',
          permiso: 'view_apb'
        },
        {
            name: 'Registrar APB',
            permiso: 'create_apb'
        },
        {
            name: 'Editar APB',
            permiso: 'edit_apb'
        },
        {
            name: 'Eliminar APB',
            permiso: 'delete_apb'
        },
        {
            name: 'Listar Convenios',
            permiso: 'view_contratos'
        },
        {
            name: 'Registrar Convenios',
            permiso: 'create_contratos'
        },
        {
            name: 'Eliminar Convenios',
            permiso: 'delete_contratos'
        }
      ]
    },
    {
      name: 'siau - sancionados',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_sanctioned'
        },
        {
            name: 'Registrar',
            permiso: 'create_sanctioned'
        },
        {
            name: 'Editar',
            permiso: 'edit_sanctioned'
        },
        {
            name: 'Eliminar',
            permiso: 'delete_sanctioned'
        },
        {
            name: 'Enviar recordatorios',
            permiso: 'send_reminders'
        }
      ]
    },
    {
      name: 'siau - parametros',
      permisos: [
        {
            name: 'Crear capacitación',
            permiso: 'view_siau_parameter'
        }
      ]
    },
    {
      name: 'siau - reportes',
      permisos: [
        {
            name: 'Listar',
            permiso: 'view_siau_report'
        }
      ]
    },
]