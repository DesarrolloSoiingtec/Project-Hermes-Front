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
        path: '/roles-permisos',
        name: 'rolesPermisos',
        component: () => import('@/pages/Permission/roles-permisos.vue'),
        meta: { permission: 'view_role' } // Agregar permiso
    },
      {
        path: '/company',
        name: 'company',
        component: () => import('@/pages/company/index.vue'),
        meta: { permission: 'view_company' } // Agregar permiso
    },
    {
        path: '/users',
        name: 'users',
        component: () => import('@/pages/Permission/users.vue'),
        meta: { permission: 'view_user' } // Agregar permiso
    },
    ]].map(route => recursiveLayouts(route)),
  ],
})

setupGuards(router)
export { router }
export default function (app) {
  app.use(router)
}
