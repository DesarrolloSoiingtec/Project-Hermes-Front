<template>
  <VCard class="event-modal-card">
    <!-- Header del Modal -->
    <VCardItem class="event-header">
      <VCardTitle class="d-flex align-center justify-space-between bt-4">
        <div class="d-flex align-center">
          <VIcon 
            icon="ri-notification-line" 
            color="primary" 
            size="28" 
            class="mr-3"
          />
          <div>
            <h2 class="text-h5 font-weight-bold mb-1">Noticias y Actualizaciones</h2>
          </div>
        </div>
        <VBtn
          icon
          variant="text"
          color="error"
          size="small"
          @click="closeModal"
          aria-label="Cerrar modal"
        >
          <VIcon icon="ri-close-line" size="20" />
        </VBtn>
      </VCardTitle>
    </VCardItem>

    <VDivider />

    <!-- Contenido Principal con Carousel -->
    <VCardText class="pa-0">
      <div class="carousel-container">
        <!-- Indicadores de posición -->
        <div class="carousel-indicators">
          <VBtn
            v-for="(item, index) in newsItems"
            :key="index"
            :variant="currentSlide === index ? 'tonal' : 'text'"
            :color="currentSlide === index ? 'primary' : 'grey'"
            size="x-small"
            icon
            @click="goToSlide(index)"
          >
            <VIcon icon="ri-circle-fill" size="8" />
          </VBtn>
        </div>

        <!-- Carousel -->
        <VWindow v-model="currentSlide" class="carousel-window">
          <VWindowItem
            v-for="(item, index) in newsItems"
            :key="index"
            class="carousel-item"
          >
            <div class="news-card">
              <!-- Imagen de la noticia -->
              <div class="news-image-container">
                <VImg
                  :src="item.image"
                  :alt="item.title"
                  height="240"
                  cover
                  class="news-image"
                >
                  <template #placeholder>
                    <div class="d-flex align-center justify-center fill-height">
                      <VProgressCircular
                        color="grey-lighten-4"
                        indeterminate
                      />
                    </div>
                  </template>
                </VImg>
                
                <!-- Badge de categoría -->
                <VChip
                  :color="item.category.color"
                  variant="flat"
                  size="small"
                  class="category-badge"
                >
                  <VIcon :icon="item.category.icon" start size="16" />
                  {{ item.category.name }}
                </VChip>
              </div>

              <!-- Contenido de la noticia -->
              <div class="news-content">
                <div class="news-meta mb-3">
                  <VChip
                    color="grey"
                    variant="tonal"
                    size="small"
                    prepend-icon="ri-calendar-line"
                  >
                    {{ formatDate(item.date) }}
                  </VChip>
                  <VChip
                    v-if="item.priority === 'high'"
                    color="error"
                    variant="tonal"
                    size="small"
                    prepend-icon="ri-alarm-warning-line"
                    class="ml-2"
                  >
                    Importante
                  </VChip>
                </div>

                <h3 class="text-h6 font-weight-bold mb-3 news-title">
                  {{ item.title }}
                </h3>

                <p class="text-body-1 text-medium-emphasis mb-4 news-description">
                  {{ item.description }}
                </p>

                <!-- Tags -->
                <div class="news-tags mb-4">
                  <VChip
                    v-for="tag in item.tags"
                    :key="tag"
                    variant="outlined"
                    size="small"
                    class="mr-2 mb-1"
                  >
                    {{ tag }}
                  </VChip>
                </div>

                <!-- Acciones -->
                <div class="news-actions d-flex justify-space-between align-center">
                  <div class="d-flex align-center">
                    <VBtn
                      v-if="item.link"
                      :href="item.link"
                      target="_blank"
                      color="primary"
                      variant="flat"
                      size="small"
                      prepend-icon="ri-external-link-line"
                    >
                      Leer más
                    </VBtn>
                  </div>
                  
                  <div class="d-flex align-center">
                    <VTooltip text="Compartir">
                      <template #activator="{ props }">
                        <VBtn
                          v-bind="props"
                          icon="ri-share-line"
                          variant="text"
                          size="small"
                          color="grey"
                          @click="shareNews(item)"
                        />
                      </template>
                    </VTooltip>
                  </div>
                </div>
              </div>
            </div>
          </VWindowItem>
        </VWindow>

        <!-- Controles de navegación -->
        <VBtn
          v-if="newsItems.length > 1"
          icon
          variant="flat"
          color="white"
          size="small"
          class="carousel-control carousel-control-prev"
          @click="previousSlide"
          :disabled="currentSlide === 0"
        >
          <VIcon icon="ri-arrow-left-line" />
        </VBtn>

        <VBtn
          v-if="newsItems.length > 1"
          icon
          variant="flat"
          color="white"
          size="small"
          class="carousel-control carousel-control-next"
          @click="nextSlide"
          :disabled="currentSlide === newsItems.length - 1"
        >
          <VIcon icon="ri-arrow-right-line" />
        </VBtn>
      </div>
    </VCardText>

    <VDivider />

    <!-- Footer con estadísticas -->
    <VCardActions class="event-footer">
      <div class="w-100 d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <VIcon icon="ri-information-line" size="16" color="grey" class="mr-2" />
          <span class="text-caption text-medium-emphasis">
            {{ currentSlide + 1 }} de {{ newsItems.length }} noticias
          </span>
        </div>
        
        <div class="d-flex align-center ga-4">
          <VBtn
            variant="outlined"
            color="primary"
            size="small"
            prepend-icon="ri-close-line"
            @click="closeModal"
          >
            Cerrar
          </VBtn>
        </div>
      </div>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// Definir emisores
const emit = defineEmits(['close'])

// Estado reactivo
const currentSlide = ref(0)

// Datos de ejemplo para noticias y anuncios
const newsItems = ref([
  {
    id: 1,
    title: 'Actualización de Servicios - Agosto 2025',
    description: 'Nuevas funcionalidades disponibles en nuestra plataforma de correo electrónico. Mejoras en la velocidad de entrega y nuevas plantillas diseñadas especialmente para aumentar la tasa de apertura.',
    image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600&h=240&fit=crop',
    date: '2025-08-05',
    category: {
      name: 'Actualización',
      color: 'info',
      icon: 'ri-refresh-line'
    },
    tags: ['Plataforma', 'Mejoras', 'Email'],
    priority: 'high',
    link: 'https://help.example.com/updates/august-2025',
    downloadUrl: null,
    read: false
  },
  {
    id: 2,
    title: 'Nuevas Integraciones Disponibles',
    description: 'Ahora puedes conectar tu cuenta con Salesforce, HubSpot y Mailchimp para sincronizar automáticamente tus contactos y campañas de marketing.',
    image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&h=240&fit=crop',
    date: '2025-07-28',
    category: {
      name: 'Integración',
      color: 'success',
      icon: 'ri-plug-line'
    },
    tags: ['API', 'Integraciones', 'CRM'],
    priority: 'medium',
    link: 'https://docs.example.com/integrations',
    downloadUrl: 'https://example.com/downloads/integration-guide.pdf',
    read: false
  }
])

// Métodos
const closeModal = () => {
  emit('close')
}

const goToSlide = (index) => {
  currentSlide.value = index
}

const nextSlide = () => {
  if (currentSlide.value < newsItems.value.length - 1) {
    currentSlide.value++
  }
}

const previousSlide = () => {
  if (currentSlide.value > 0) {
    currentSlide.value--
  }
}

const toggleRead = (index) => {
  newsItems.value[index].read = !newsItems.value[index].read
}

const markAllAsRead = () => {
  newsItems.value.forEach(item => {
    item.read = true
  })
}

const shareNews = (item) => {
  if (navigator.share) {
    navigator.share({
      title: item.title,
      text: item.description,
      url: item.link || window.location.href
    })
  } else {
    // Fallback para navegadores que no soportan Web Share API
    const text = `${item.title}\n\n${item.description}\n\n${item.link || window.location.href}`
    navigator.clipboard.writeText(text).then(() => {
      // Aquí podrías mostrar un snackbar de confirmación
      console.log('Contenido copiado al portapapeles')
    })
  }
}

const manageNotifications = () => {
  // Aquí implementarías la lógica para configurar notificaciones
  console.log('Abrir configuración de notificaciones')
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Auto-play del carousel (opcional)
let autoPlayInterval = null

const startAutoPlay = () => {
  autoPlayInterval = setInterval(() => {
    if (currentSlide.value < newsItems.value.length - 1) {
      nextSlide()
    } else {
      currentSlide.value = 0
    }
  }, 5000) // Cambia cada 5 segundos
}

const stopAutoPlay = () => {
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval)
    autoPlayInterval = null
  }
}

// Lifecycle hooks
onMounted(() => {
  // Opcional: Iniciar auto-play
  // startAutoPlay()
})

onUnmounted(() => {
  stopAutoPlay()
})

// Soporte para navegación con teclado
const handleKeydown = (event) => {
  switch (event.key) {
    case 'ArrowLeft':
      previousSlide()
      break
    case 'ArrowRight':
      nextSlide()
      break
    case 'Escape':
      closeModal()
      break
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.event-modal-card {
  max-width: 900px;
  margin: 0 auto;
  border-radius: 16px !important;
  overflow: hidden;
}

.event-header {
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  padding: 24px 32px;
}

.carousel-container {
  position: relative;
  background-color: rgb(var(--v-theme-surface));
}

.carousel-indicators {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  background-color: rgba(var(--v-theme-on-surface), 0.02);
}

.carousel-window {
  min-height: 500px;
}

.carousel-item {
  padding: 0;
}

.news-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.news-image-container {
  position: relative;
  overflow: hidden;
}

.news-image {
  transition: transform 0.3s ease;
}

.news-image:hover {
  transform: scale(1.05);
}

.category-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 2;
  font-weight: 600;
}

.news-content {
  padding: 24px 32px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.news-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.news-title {
  line-height: 1.3;
  color: rgb(var(--v-theme-on-surface));
}

.news-description {
  line-height: 1.6;
  flex: 1;
}

.news-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.news-actions {
  margin-top: auto;
}

.carousel-control {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.carousel-control-prev {
  left: 16px;
}

.carousel-control-next {
  right: 16px;
}

.event-footer {
  background-color: rgba(var(--v-theme-on-surface), 0.02);
  padding: 20px 32px;
}

/* Responsive */
@media (max-width: 768px) {
  .event-modal-card {
    margin: 16px;
    max-width: calc(100vw - 32px);
  }
  
  .event-header {
    padding: 20px 24px;
  }
  
  .news-content {
    padding: 20px 24px;
  }
  
  .event-footer {
    padding: 16px 24px;
  }
  
  .event-footer .d-flex {
    flex-direction: column;
    gap: 16px;
    align-items: stretch !important;
  }
  
  .carousel-control {
    display: none;
  }
}

/* Animaciones */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.carousel-item {
  animation: slideIn 0.3s ease-out;
}

/* Mejoras para modo oscuro */
.v-theme--dark .event-header {
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

.v-theme--dark .category-badge {
  backdrop-filter: blur(8px);
  background-color: rgba(0, 0, 0, 0.6) !important;
}

.v-theme--dark .carousel-control {
  background-color: rgba(255, 255, 255, 0.9) !important;
  color: rgb(var(--v-theme-on-surface)) !important;
}
</style>
