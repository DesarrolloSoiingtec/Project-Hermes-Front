<template>
  <div class="dashboard-container">
    <!-- Sección de bienvenida y fecha -->
    <!-- Sección de bienvenida y fecha -->
    <VCard class="welcome-card mb-6" elevation="3">
      <div class="welcome-pattern"></div>
      <VCardItem>
        <template #prepend>
          <VAvatar
            size="large"
            color="primary"
            variant="tonal"
            class="welcome-avatar"
          >
            <VImg v-if="userAvatar" :src="userAvatar" />
            <VIcon v-else size="32" icon="tabler-user" />
          </VAvatar>
        </template>
        
        <VCardTitle class="text-h4 font-weight-bold">
          ¡Bienvenido de nuevo, {{ userDisplayName }}!
        </VCardTitle>
        <VCardSubtitle class="mt-1 text-subtitle-1">
          {{ getCurrentDateTime() }}
        </VCardSubtitle>
      </VCardItem>
      
      <VCardText class="text-body-1">
        Nos alegra verte de nuevo en el sistema. Aquí tienes un resumen de tu actividad reciente.
      </VCardText>
    </VCard>

    <!-- Accesos rápidos -->
    <VRow>
      <VCol
        v-for="(item, index) in quickAccess"
        :key="index"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <VCard
          :color="item.color"
          variant="tonal"
          class="access-card"
          @click="navigateTo(item.route)"
          elevation="0"
        >
          <VCardItem>
            <template #prepend>
              <VAvatar
                :color="item.color"
                variant="tonal"
                size="42"
              >
                <VIcon
                  :icon="item.icon"
                  size="24"
                />
              </VAvatar>
            </template>
            <VCardTitle>{{ item.title }}</VCardTitle>
            <VCardSubtitle>{{ item.subtitle }}</VCardSubtitle>
          </VCardItem>
        </VCard>
      </VCol>
    </VRow>

    <!-- Noticias -->
    <VCard class="mt-6" title="Noticias y Actualizaciones">
      <template #prepend>
        <VIcon icon="tabler-news" color="primary" />
      </template>
      <template #append>
        <VBtn
          variant="text"
          color="primary"
          size="small"
          class="d-flex align-center"
        >
          Ver todas
          <VIcon end icon="tabler-chevron-right" />
        </VBtn>
      </template>
      
      <VDivider />
      
      <VCardText>
        <VRow>
          <VCol
            v-for="(news, index) in newsItems"
            :key="index"
            cols="12"
            sm="6"
            md="4"
          >
            <VCard
              class="news-card"
              variant="outlined"
              elevation="0"
            >
              <div class="news-image-container">
                <VImg
                  :src="news.image"
                  height="200"
                  cover
                  class="news-image"
                />
                <div class="news-date-badge">
                  {{ news.date }}
                </div>
              </div>
              <VCardItem>
                <VCardTitle class="news-title">{{ news.title }}</VCardTitle>
              </VCardItem>
              <VCardText class="news-content">
                {{ news.content }}
              </VCardText>
              <VDivider />
              <VCardActions>
                <VBtn
                  variant="text"
                  color="primary"
                >
                  Leer más
                </VBtn>
                <VSpacer />
                <VBtn
                  icon
                  variant="text"
                  size="small"
                >
                  <VIcon icon="tabler-share" />
                </VBtn>
                <VBtn
                  icon
                  variant="text"
                  size="small"
                >
                  <VIcon icon="tabler-bookmark" />
                </VBtn>
              </VCardActions>
            </VCard>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Referencias para datos del usuario
const userAvatar = ref(null)
const userDisplayName = ref('Usuario')

// Cargar datos del usuario desde localStorage al montar el componente
onMounted(() => {
  try {
    const userDataStr = localStorage.getItem('user')
    if (userDataStr) {
      const userData = JSON.parse(userDataStr)
      if (userData.avatar_url) {
        userAvatar.value = userData.avatar_url
      }
      if (userData.name) {
        userDisplayName.value = userData.name
      }
    }
  } catch (error) {
    console.error('Error al cargar datos del usuario:', error)
  }
})

// Noticias
const newsItems = [
  {
    title: 'Nueva actualización del sistema',
    date: '15 de Junio, 2023',
    content: 'Hemos lanzado una nueva actualización con mejoras de rendimiento y nuevas funcionalidades.',
    image: 'https://imgs.search.brave.com/M42mi-D-YOt1m-9mXmZxcVJ25UMRE6qJNkgn0EyKGMQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMuY3RmYXNzZXRz/Lm5ldC9hYXgxY2Zi/d2hxb2cvNDF4MHRI/Q3ZDQlV0RFdTMWI4/STc5Ti9lN2VmOTUy/Y2RlMDkyZjY1YjMw/OWUyZTA4MWZkNTBj/NC9udWNvci1kYXRh/LXN5c3RlbXMuanBn'
  },
  {
    title: 'Mantenimiento programado',
    date: '20 de Junio, 2023',
    content: 'El sistema estará en mantenimiento el próximo fin de semana para implementar mejoras de seguridad.',
    image: 'https://cdn.pixabay.com/photo/2016/11/27/21/42/stock-1863880_960_720.jpg'
  },
  {
    title: 'Nuevos módulos disponibles',
    date: '10 de Junio, 2023',
    content: 'Se han añadido nuevos módulos para gestión de recursos y seguimiento de proyectos.',
    image: 'https://media.istockphoto.com/id/1401460590/es/foto/hombre-de-negocios-trabajando-en-una-computadora-port%C3%A1til-con-%C3%ADcono-de-administraci%C3%B3n-de.jpg?s=612x612&w=0&k=20&c=mWmY60IABgxHH6Ja6GP9J9ZZO5kb_uNCXT2WYOfI9Sw='
  }
]

// Accesos rápidos
const quickAccess = [
  {
    title: 'Nuevo Proyecto',
    subtitle: 'Crear un proyecto',
    icon: 'tabler-plus',
    color: '#ff8383', 
    route: '/projects/new'
  },
  {
    title: 'Mis Tareas',
    subtitle: 'Ver tareas pendientes',
    icon: 'tabler-list-check',
    color: 'success',
    route: '/tasks'
  },
  {
    title: 'Reportes',
    subtitle: 'Analizar estadísticas',
    icon: 'tabler-chart-bar',
    color: 'info',
    route: '/reports'
  },
  {
    title: 'Configuración',
    subtitle: 'Ajustes del sistema',
    icon: 'tabler-settings',
    color: 'warning',
    route: '/settings'
  }
]

// Obtener fecha y hora actual formateada
const getCurrentDateTime = () => {
  const now = new Date()
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }
  return now.toLocaleDateString('es-ES', options)
}

// Función para navegar a rutas
const navigateTo = (route) => {
  router.push(route)
}

definePage({
  meta: {
    permission: 'all'
  },
})
</script>

<style scoped>
.dashboard-container {
  padding-bottom: 24px;
}

/* Tarjeta de bienvenida */
.welcome-card {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)), #1b337e);
  color: white;
}

.welcome-pattern {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  opacity: 0.07;
  background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0);
  background-size: 20px 20px;
  pointer-events: none;
  z-index: 1;
}

.welcome-card::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 300px;
  height: 100%;
  background: rgba(255, 255, 255, 0.15);
  clip-path: polygon(100% 0, 0% 100%, 100% 100%);
  z-index: 1;
}

.welcome-card :deep(.v-card-title),
.welcome-card :deep(.v-card-subtitle),
.welcome-card :deep(.v-card-text) {
  color: white !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

.welcome-avatar {
  border: 2px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

/* Tarjetas de acceso rápido */
.access-card {
  cursor: pointer;
  transition: all 0.3s ease;
  height: 100%;
}

.access-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(var(--v-theme-on-surface-rgb), 0.1) !important;
}

/* Custom color handling for hex values */
.access-card[color="#666CFF"] {
  background-color: rgba(102, 108, 255, 0.15);
}

.v-avatar[color="#666CFF"] {
  background-color: rgba(102, 108, 255, 0.2);
  color: #666CFF;
}

/* Tarjetas de noticias */
.news-card {
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.news-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(var(--v-theme-on-surface-rgb), 0.1) !important;
  border-color: rgba(var(--v-theme-primary-rgb), 0.3);
}

.news-image-container {
  position: relative;
  overflow: hidden;
}

.news-image {
  transition: transform 0.5s ease;
}

.news-card:hover .news-image {
  transform: scale(1.05);
}

.news-date-badge {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  backdrop-filter: blur(4px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.news-title {
  font-size: 1.1rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-content {
  flex-grow: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>








