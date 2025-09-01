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
        path: '/Destinatarios',
        name: 'destinatarios',
        component: () => import('@/pages/Activity/recipients.vue'),
        meta: { permission: 'all' } // Actualizado el permiso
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
        component: () => import('@/pages/company/index.vue'),
        meta: { permission: 'view_company' } // Agregar permiso
    },
    {
        path: '/empresa',
        name: 'empresa',
        component: () => import('@/pages/company/index.vue'),
        meta: { permission: 'view_company' } // Agregar permiso
    },
    {
        path: '/usuarios',
        name: 'usuarios',
        component: () => import('@/pages/Authentication/Users.vue'),
        meta: { permission: 'view_user' } // Agregar permiso
    },
    {
        path: '/correos',
        name: 'correos',
        component: () => import('@/pages/drawUpPage/index.vue'),
        meta: { permission: 'view_correos' } // Agregar permiso
    },
    {
        path: '/mail',
        name: 'mail',
        component: () => import('@/pages/Mail/Index.vue'),
        meta: { 
            permission: 'view_correos',
            layout: 'blank'
        }
    },
    ]].map(route => recursiveLayouts(route)),
  ],
})

setupGuards(router)
export { router }
export default function (app) {
  app.use(router)
}
