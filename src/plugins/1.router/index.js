import { setupLayouts } from 'virtual:generated-layouts'
import { createRouter, createWebHistory } from 'vue-router/auto'
import { setupGuards } from './guards'


function recursiveLayouts(route) {
  if (route.children) {
    for (let i = 0; i < route.children.length; i++)
      route.children[i] = recursiveLayouts(route.children[i])
    
    return route
  }
  
  return setupLayouts([route])[0]
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to) {
    if (to.hash)
      return { el: to.hash, behavior: 'smooth', top: 60 }
    
    return { top: 0 }
  },
  extendRoutes: pages => [
    ...[{
      path: '/',
      name: 'index',
      redirect: to => {
        // TODO: Get type from backend
        const userData = localStorage.getItem('user');
        if (userData)  
          return { name: 'dashboard'};
        return { name: 'login', query: to.query }
      },
    }],
    ...[...pages,...[
      {
        path: '/Dashboard',
        name: 'Dashboard',
        component: () => import('@/pages/dashboard/index.vue'),
        // meta: {
        //   not_authenticated: false,
        // }
      },
      {
        path: '/profile',
        name: 'perfil',
        component: () => import('@/pages/perfil/profile.vue'),
        meta: { permission: 'view_profile' } // Agregar permiso
    },
    // {
    //   path: '/consola',
    //   name: 'consola',
    //   component: () => import('@/pages/console/index.vue'),
    //   meta: { permission: 'all' } // Agregar permiso
    //   },
      {
        path: '/sql',
        name: 'sql',
        component: () => import('@/pages/ConsoleSQL/index.vue'),
        meta: { permission: 'all' } // Actualizado el permiso
      },
      {
        path: '/capacitacion-pedagogica',
        name: 'sancion-pedagogica',
        component: () => import('@/pages/user/index.vue'),
        meta: { 
          public: true, // This makes the route accessible without authentication
          layout: 'blank'
        }
      },
      {
        path: '/dashboard-usuarios',
        name: 'dashboard-usuarios',
        component: () => import('@/pages/user/dashboard.vue'),
        meta: { 
          public: true, // This makes the route accessible without authentication
          layout: 'blank',
          beforeEnter: (to, from, next) => {
            const invitadoData = localStorage.getItem('invitado')
            if (invitadoData) {
              next() // Allow access if 'invitado' exists in localStorage
            } else {
              next('/capacitacion-pedagogica') // Redirect to login page if not
            }
          }
        }
      },
      {
        path: '/prueba-usuarios',
        name: 'prueba-usuarios',
        component: () => import('@/pages/user/prueba.vue'),
        meta: { 
          public: true, // This makes the route accessible without authentication
          layout: 'blank',
          beforeEnter: (to, from, next) => {
            const invitadoData = localStorage.getItem('invitado')
            if (invitadoData) {
              next() // Allow access if 'invitado' exists in localStorage
            } else {
              next('/capacitacion-pedagogica') // Redirect to login page if not
            }
          }
        }
      },
      {
        path: '/roles-permisos',
        name: 'rolesPermisos',
        component: () => import('@/pages/permission/roles-permisos.vue'),
        meta: { permission: 'view_role' } // Agregar permiso
    },
      {
        path: '/compañia',
        name: 'compañia',
        component: () => import('@/pages/company/companyIndex.vue'),
        meta: { permission: 'view_company' } // Agregar permiso
    },
    {
      path: '/sucursales',
      name: 'sucursales',
      component: () => import('@/pages/branch/index.vue'),
      meta: { permission: 'view_branch' } // Agregar permiso
  },
    {
        path: '/users',
        name: 'users',
        component: () => import('@/pages/permission/users.vue'),
        meta: { permission: 'view_user' } // Agregar permiso
    },
    {
      path: '/siau/capacitados',
      name: 'capacitados',
      component: () => import('@/pages/siau/sancionados.vue'),
      meta: { permission: 'view_sanctioned' } // Agregar permiso
    },
    {
      path: '/siau/parametros',
      name: 'parametros',
      component: () => import('@/pages/siau/parametros.vue'),
      meta: { permission: 'view_siau_parameter' } // Agregar permiso
    },
    {
      path: '/siau/reporte-capacitados',
      name: 'reportes-siau',
      component: () => import('@/pages/Reports/reportes-siau-table.vue'),
      meta: { permission: 'view_siau_report' } // Agregar permiso
    },
    {
      path: '/siau/reporte-capacitados-detallado',
      name: 'reportes-siau-detallado',
      component: () => import('@/pages/Reports/reportes-siau-table-detallado.vue'),
      meta: { permission: 'view_siau_report' } // Agregar permiso
    },
    {
      path: '/siau/reporte-capacitados-graficos',
      name: 'reportes-siau-graficos',
      component: () => import('@/pages/Reports/reportes-siau-graficos.vue'),
      meta: { permission: 'view_siau_report' } // Agregar permiso
    },
    {
      path: '/siau/reporte-siau-pqrs',
      name: 'reportes-siau-pqrs',
      component: () => import('@/pages/Reports/reportes-siau-pqrs.vue'),
      meta: { permission: 'view_siau_report' } // Agregar permiso
    },
    {
      path: '/especialidades',
      name: 'especialidades',
      component: () => import('@/pages/specialty/index.vue'),
      meta: { permission: 'view_specialty' } // Agregar permiso
    },
    {
      path: '/servicios',
      name: 'servicios',
      component: () => import('@/pages/service/index.vue'),
      meta: { permission: 'view_services' } // Agregar permiso
    },
    {
      path: '/concepto-servicio',
      name: 'concepto-servicio',
      component: () => import('@/pages/concept_service/index.vue'),
      meta: { permission: 'view_service_concepts' } // Agregar permiso
    },
    {
      path: '/contratos',
      name: 'contratos',
      component: () => import('@/pages/apb/index.vue'),
      meta: { permission: 'view_apb' } // Agregar permiso
    },
    {
      path: '/comic-soon',
      name: 'comicsoon',
      component: () => import('@/pages/comic-soon/index.vue'),
      meta: { permission: 'view_comic_soon' } // Agregar permiso
    },
    ]].map(route => recursiveLayouts(route)),
  ],
})

setupGuards(router)
export { router }
export default function (app) {
  app.use(router)
}
