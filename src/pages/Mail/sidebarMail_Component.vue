<template>
  <v-navigation-drawer
    permanent
    width="280"
    class="mail-sidebar"
  >
    <!-- Header con logo -->
    <v-list-item class="px-4 py-3 header-logo">
      <template v-slot:prepend>
        <router-link to="/dashboard" class="logo-wrapper" style="display:flex;justify-content:center;align-items:center;">
          <img 
            src="/completo_negro_naranja.png" 
            alt="Logo"
            class="logo-image"
          />
        </router-link>
      </template>
      <template v-slot:append>
        <v-btn 
          icon 
          size="small" 
          variant="text"
          class="apps-menu-btn"
        >
          <v-icon>ri-apps-line</v-icon>
          
          <!-- Componente del menú de aplicaciones anclado al botón -->
          <menu-apps-component 
            v-model:is-visible="appsMenuVisible"
            @app-selected="handleAppSelected"
          />
        </v-btn>
      </template>
    </v-list-item>

    <v-divider></v-divider>

    <!-- Botón Nuevo Mensaje -->
    <div class="pa-3">
      <v-btn
        color="primary"
        block
        size="large"
        prepend-icon="ri-add-line"
        class="text-none"
      >
        Nuevo mensaje
      </v-btn>
    </div>

    <!-- Menú principal -->
    <v-list density="compact" nav>
      <v-list-item
        prepend-icon="ri-inbox-line"
        title="Bandeja de entrada"
        value="inbox"
        active
      >
        <template v-slot:append>
          <v-chip size="small" color="primary">169</v-chip>
        </template>
      </v-list-item>

      <v-list-item
        prepend-icon="ri-draft-line"
        title="Borradores"
        value="drafts"
      ></v-list-item>

      <v-list-item
        prepend-icon="ri-send-plane-line"
        title="Enviada"
        value="sent"
      ></v-list-item>

      <v-list-item
        prepend-icon="ri-star-line"
        title="Destacados"
        value="starred"
      ></v-list-item>

      <!-- Sección Menos (colapsable) -->
      <v-list-group value="less">
        <template v-slot:activator="{ props }">
          <v-list-item
            v-bind="props"
            prepend-icon="ri-arrow-down-s-line"
            title="Menos"
            class="text-body-2"
          ></v-list-item>
        </template>

        <v-list-item
          prepend-icon="ri-archive-line"
          title="Archivo"
          value="archive"
          class="ml-4"
        ></v-list-item>

        <v-list-item
          prepend-icon="ri-spam-line"
          title="Spam"
          value="spam"
          class="ml-4"
        ></v-list-item>

        <v-list-item
          prepend-icon="ri-delete-bin-line"
          title="Papelera"
          value="trash"
          class="ml-4"
        ></v-list-item>
      </v-list-group>

      <v-list-item
        prepend-icon="ri-mail-line"
        title="Todo el correo"
        value="all"
      >
        <template v-slot:append>
          <span class="text-caption">169</span>
        </template>
      </v-list-item>

      <!-- Sección Vistas (colapsable) -->
      <v-list-group value="views">
        <template v-slot:activator="{ props }">
          <v-list-item
            v-bind="props"
            prepend-icon="ri-arrow-down-s-line"
            title="Vistas"
            class="text-body-2"
          ></v-list-item>
        </template>

        <v-list-item
          prepend-icon="ri-newspaper-line"
          title="Boletines"
          value="newsletters"
          class="ml-4"
        ></v-list-item>
      </v-list-group>

      <!-- Carpetas -->
      <v-list-item class="d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <v-icon class="mr-3">ri-arrow-right-s-line</v-icon>
          <span>Carpetas</span>
        </div>
        <div>
          <v-btn icon size="x-small" variant="text">
            <v-icon>ri-add-line</v-icon>
          </v-btn>
          <v-btn icon size="x-small" variant="text">
            <v-icon>ri-settings-line</v-icon>
          </v-btn>
        </div>
      </v-list-item>

      <!-- Etiquetas -->
      <v-list-item class="d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <v-icon class="mr-3">ri-arrow-right-s-line</v-icon>
          <span>Etiquetas</span>
        </div>
        <div>
          <v-btn icon size="x-small" variant="text">
            <v-icon>ri-add-line</v-icon>
          </v-btn>
          <v-btn icon size="x-small" variant="text">
            <v-icon>ri-settings-line</v-icon>
          </v-btn>
        </div>
      </v-list-item>
    </v-list>

    <!-- Footer con información de almacenamiento -->
    <template v-slot:append>
      <div class="pa-3">
        <v-divider class="mb-3"></v-divider>
        <div class="text-caption text-center">
          <div>55.70 MB / 500.00 MB</div>
          <v-progress-linear
            :model-value="11.14"
            color="primary"
            height="4"
            class="mt-1 mb-2"
          ></v-progress-linear>
          <div>Versión:0.1.9</div>
        </div>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script setup>
import { ref } from 'vue'
import MenuAppsComponent from './menuApps_Component.vue'

// Estado reactivo
const appsMenuVisible = ref(false)

// Métodos
const handleAppSelected = (app) => {
  console.log('App seleccionada:', app)
  // Aquí puedes manejar la navegación o acciones específicas
  // El menú se cierra automáticamente en el componente MenuApps
}
</script>

<style scoped>
.mail-sidebar {
  border-right: 1px solid rgba(0, 0, 0, 0.12);
}

.v-list-item--active {
  background-color: rgba(98, 91, 255, 0.1);
}

.header-logo {
  align-items: center;
}

.logo-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.logo-image {
  height: 40px;
  width: auto;
  max-width: 220px;
  object-fit: contain;
  display: block;
}

/* Estilos para el botón de apps */
.apps-menu-btn {
  position: relative;
}
</style>
