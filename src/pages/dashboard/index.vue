<template>
  <div class="dashboard-container">
    <!-- Sección de bienvenida y fecha -->
    <VCard class="welcome-card mb-6" elevation="3">
      <VCardItem>
        <template #prepend>
          <VAvatar
            size="large"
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
    <!-- Resto del código permanece igual -->
    <!-- Accesos rápidos -->
    <VCard class="mb-6" elevation="2">
      <VCardTitle class="d-flex align-center py-3 px-5">
        <VIcon icon="tabler-apps" class="me-2" color="primary" />
        <span class="text-h6">Accesos rápidos</span>
      </VCardTitle>
      <VDivider />
      <VCardText class="pa-5">
        <VRow>
          <VCol
            v-for="(item, index) in quickAccess"
            :key="index"
            cols="12"
            sm="6"
            md="4"
          >
            <VCard
              :color="item.color"
              variant="tonal"
              class="quick-access-card"
              @click="navigateTo(item.route)"
              elevation="0"
            >
              <VCardItem>
                <template #prepend>
                  <VAvatar
                    :color="item.color"
                    variant="outlined"
                    class="access-icon-container"
                  >
                    <VIcon
                      :icon="item.icon"
                      size="24"
                    />
                  </VAvatar>
                </template>
                <VCardTitle class="font-weight-bold">{{ item.title }}</VCardTitle>
                <VCardSubtitle>{{ item.subtitle }}</VCardSubtitle>
              </VCardItem>
            </VCard>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Noticias -->
    <VCard elevation="2">
      <VCardTitle class="d-flex justify-space-between align-center py-3 px-5">
        <div class="d-flex align-center">
          <VIcon icon="tabler-news" class="me-2" color="primary" />
          <span class="text-h6">Noticias y Actualizaciones</span>
        </div>
        
      </VCardTitle>
      <VDivider />
      <VCardText class="pa-5">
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
              elevation="1"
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
                <VCardTitle class="news-title font-weight-bold">{{ news.title }}</VCardTitle>
              </VCardItem>
              <VCardText class="news-content">
                {{ news.content }}
              </VCardText>
              <VDivider />
              <VCardActions>
                <VBtn
                  variant="text"
                  color="primary"
                  class="text-capitalize"
                >
                  Leer más
                </VBtn>
                <VSpacer />
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  color="secondary"
                >
                  <VIcon icon="tabler-share" />
                </VBtn>
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  color="secondary"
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

// Simulación de datos de usuario - Reemplazar con datos reales de autenticación
const userName = ref('Usuario')

// Noticias
const newsItems = [
  {
    title: 'Nueva actualización del sistema',
    date: '15 de Junio, 2023',
    content: 'Hemos lanzado una nueva actualización con mejoras de rendimiento y nuevas funcionalidades.',
    image: 'https://cdn.pixabay.com/photo/2018/05/08/08/44/artificial-intelligence-3382507_960_720.jpg'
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
    image: 'https://cdn.pixabay.com/photo/2018/03/15/16/11/background-3228704_960_720.jpg'
  }
]

// Accesos rápidos
const quickAccess = [
  {
    title: 'Nuevo Proyecto',
    subtitle: 'Crear un proyecto',
    icon: 'tabler-plus',
    color: 'primary',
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

/* Reglas para la tarjeta de bienvenida */
.welcome-card {
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.v-theme--light .welcome-card {
  background: linear-gradient(135deg, var(--v-theme-primary), var(--v-theme-info));
  color: white;
}

.v-theme--dark .welcome-card {
  background: linear-gradient(135deg, var(--v-theme-primary), var(--v-theme-info));
  color: white;
}

.welcome-card::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 300px;
  height: 100%;
  background: rgba(255, 255, 255, 0.2);
  clip-path: polygon(100% 0, 0% 100%, 100% 100%);
}

.welcome-avatar {
  background: rgba(255, 255, 255, 0.3) !important;
  border: 2px solid rgba(255, 255, 255, 0.7);
}

/* Aseguramos que el texto sea legible en ambos temas */
.v-theme--light .welcome-card :deep(.v-card-title),
.v-theme--light .welcome-card :deep(.v-card-subtitle),
.v-theme--light .welcome-card :deep(.v-card-text) {
  color: white !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.v-theme--dark .welcome-card :deep(.v-card-title),
.v-theme--dark .welcome-card :deep(.v-card-subtitle),
.v-theme--dark .welcome-card :deep(.v-card-text) {
  color: white !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.quick-access-card {
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 12px;
  height: 100%;
}

.quick-access-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.access-icon-container {
  border-width: 2px;
}

.news-card {
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
}

.news-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.news-image-container {
  position: relative;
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
  background: rgba(var(--v-theme-primary-rgb), 0.9);
  color: white;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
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
  color: rgba(var(--v-theme-on-surface-rgb), 0.7);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>








