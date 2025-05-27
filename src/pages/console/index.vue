<template>
  <div>
    <VCard class="bg-transparent">
      <VCardTitle class="text-center text-h4 font-weight-bold pt-6 pb-2">Consola</VCardTitle>
      <VCardSubtitle class="text-center text-subtitle-1 text-medium-emphasis mb-8">Monitor de actividad del Sistema</VCardSubtitle>

      <!-- Botones de alternancia entre Terminal e Historial -->
      <div class="d-flex justify-center mb-6">
        <VBtnToggle
          v-model="activeView"
          color="primary"
          variant="elevated"
          rounded="pill"
          mandatory
          class="toggle-buttons"
        >
          <VBtn value="terminal" size="large" class="px-6">
            <VIcon start icon="ri-terminal-line" class="me-2"></VIcon>
            Consola
          </VBtn>
          <VBtn value="history" size="large" class="px-6">
            <VIcon start icon="ri-history-line" class="me-2"></VIcon>
            Historial
          </VBtn>
        </VBtnToggle>
      </div>

      <VCardText>
        <!-- Filtros -->
        <VRow class="mb-4">
          <VCol cols="12" md="4">
            <VSelect
              v-model="selectedUser"
              :items="users"
              item-title="name"
              item-value="id"
              label="Usuario"
              clearable
              variant="outlined"
              density="comfortable"
              @update:model-value="filterLogs"
            ></VSelect>
          </VCol>
          <VCol cols="12" md="4">
            <VSelect
              v-model="selectedAction"
              :items="actions"
              label="Tipo de Acción"
              clearable
              variant="outlined"
              density="comfortable"
              @update:model-value="filterLogs"
            ></VSelect>
          </VCol>
          <VCol cols="12" md="4">
            <VSelect
              v-model="selectedModule"
              :items="modules"
              label="Módulo"
              clearable
              variant="outlined"
              density="comfortable"
              @update:model-value="filterLogs"
            ></VSelect>
          </VCol>
        </VRow>

        <!-- Terminal (Visible cuando activeView es 'terminal') -->
        <VCard v-if="activeView === 'terminal'" class="terminal-card mb-4" variant="outlined">
          <VCardText class="terminal-container pa-4">
            <div class="terminal-header d-flex align-center mb-2">
              <div class="terminal-dot bg-error me-2"></div>
              <div class="terminal-dot bg-warning me-2"></div>
              <div class="terminal-dot bg-success me-2"></div>
              <span class="text-caption text-medium-emphasis">Activity Logs</span>
              <VSpacer></VSpacer>
              <VBtn 
                size="small" 
                icon 
                variant="text" 
                color="primary" 
                @click="refreshLogs"
              >
                <VIcon icon="ri-refresh-line"></VIcon>
              </VBtn>
            </div>
            <div class="terminal-content" ref="terminalContent">
              <div v-if="loading" class="d-flex justify-center my-4">
                <VProgressCircular indeterminate color="primary"></VProgressCircular>
              </div>
              <template v-else>
                <div v-if="filteredLogs.length === 0" class="text-center py-8 text-medium-emphasis">
                  No hay registros que coincidan con los filtros seleccionados
                </div>
                <div v-for="(log, index) in filteredLogs" :key="index" class="log-entry">
                  <span class="log-timestamp">{{ formatDate(log.created_at) }}</span>
                  <span class="log-user" :style="{ color: getUserColor(log.user_id) }">{{ log.user_name }}</span>
                  <span class="log-action" :class="getActionClass(log.action)">{{ log.action }}</span>
                  <span class="log-module">{{ log.module }}</span>
                  <span class="log-message">{{ log.description }}</span>
                </div>
              </template>
            </div>
          </VCardText>
        </VCard>

        <!-- Historial (Visible cuando activeView es 'history') -->
        <VCard v-else class="history-card mb-4" variant="outlined">
          <VCardText>
            <div class="d-flex align-center mb-4">
              <VIcon icon="ri-history-line" color="primary" class="me-2"></VIcon>
              <div class="text-h6">Historial de Actividad</div>
              <VSpacer></VSpacer>
              <VBtn 
                size="small" 
                icon 
                variant="text" 
                color="primary" 
                @click="loadHistoryLogs"
              >
                <VIcon icon="ri-refresh-line"></VIcon>
              </VBtn>
            </div>
            
            <div v-if="historyLoading" class="d-flex justify-center my-4">
              <VProgressCircular indeterminate color="primary"></VProgressCircular>
            </div>
            <template v-else>
              <div v-if="historyLogs.length === 0" class="text-center py-8 text-medium-emphasis">
                No hay registros históricos disponibles
              </div>
              <VTable v-else>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Usuario</th>
                    <th>Acción</th>
                    <th>Módulo</th>
                    <th>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(log, index) in historyLogs" :key="index">
                    <td>{{ formatDate(log.created_at) }}</td>
                    <td>
                      <VChip
                        size="small"
                        :color="getUserColor(log.user_id)"
                        text-color="white"
                        label
                      >
                        {{ log.user_name }}
                      </VChip>
                    </td>
                    <td>
                      <VChip
                        size="small"
                        :color="getActionColor(log.action)"
                        text-color="white"
                        label
                      >
                        {{ log.action }}
                      </VChip>
                    </td>
                    <td>{{ log.module }}</td>
                    <td>{{ log.description }}</td>
                  </tr>
                </tbody>
              </VTable>
              
              <!-- Paginación para el historial -->
              <div class="d-flex justify-center mt-4">
                <VPagination
                  v-model="historyPage"
                  :length="historyTotalPages"
                  :total-visible="7"
                  @update:model-value="loadHistoryLogs"
                ></VPagination>
              </div>
            </template>
          </VCardText>
        </VCard>
      </VCardText>
    </VCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// Refs para los datos y filtros
const logs = ref([]);
const filteredLogs = ref([]);
const users = ref([]);
const actions = ref([]);
const modules = ref([]);
const selectedUser = ref(null);
const selectedAction = ref(null);
const selectedModule = ref(null);
const loading = ref(true);
const terminalContent = ref(null);

// Refs para la vista de historial
const activeView = ref('terminal'); // 'terminal' o 'history'
const historyLogs = ref([]);
const historyLoading = ref(false);
const historyPage = ref(1);
const historyTotalPages = ref(5); // Ejemplo, esto vendría de la API

// Función para cargar los logs
const fetchLogs = async () => {
  loading.value = true;
  try {
    // Datos de ejemplo para desarrollo
    setTimeout(() => {
      logs.value = [
        { id: 1, user_id: 1, user_name: 'admin', action: 'login', module: 'auth', description: 'Usuario ha iniciado sesión', created_at: new Date() },
        { id: 2, user_id: 2, user_name: 'doctor', action: 'create', module: 'patients', description: 'Creó un nuevo paciente: Juan Pérez', created_at: new Date(Date.now() - 5 * 60000) },
        { id: 3, user_id: 3, user_name: 'nurse', action: 'update', module: 'appointments', description: 'Actualizó cita #12345', created_at: new Date(Date.now() - 15 * 60000) },
        { id: 4, user_id: 1, user_name: 'admin', action: 'delete', module: 'users', description: 'Eliminó usuario: test_user', created_at: new Date(Date.now() - 30 * 60000) },
        { id: 5, user_id: 2, user_name: 'doctor', action: 'view', module: 'medical_records', description: 'Consultó historial médico de paciente #54321', created_at: new Date(Date.now() - 45 * 60000) },
        { id: 6, user_id: 7, user_name: 'user', action: 'login', module: 'auth', description: 'Usuario ha iniciado sesión', created_at: new Date() },
        ];
      
      // Extraer usuarios, acciones y módulos únicos para los filtros
      const uniqueUsers = [...new Map(logs.value.map(log => [log.user_id, { id: log.user_id, name: log.user_name }])).values()];
      const uniqueActions = [...new Set(logs.value.map(log => log.action))];
      const uniqueModules = [...new Set(logs.value.map(log => log.module))];
      
      users.value = uniqueUsers;
      actions.value = uniqueActions;
      modules.value = uniqueModules;
      
      filterLogs();
      loading.value = false;
    }, 1000);
  } catch (error) {
    console.error('Error al cargar los logs:', error);
    loading.value = false;
  }
};

// Función para cargar el historial de logs (paginado)
const loadHistoryLogs = async () => {
  historyLoading.value = true;
  try {
    // Simulación de carga de datos históricos paginados
    setTimeout(() => {
      // Generar datos de ejemplo para el historial
      historyLogs.value = Array.from({ length: 10 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
        date.setHours(Math.floor(Math.random() * 24));
        
        const users = ['admin', 'doctor', 'nurse', 'receptionist', 'technician'];
        const actions = ['login', 'logout', 'create', 'update', 'delete', 'view'];
        const modules = ['auth', 'patients', 'appointments', 'users', 'medical_records', 'billing'];
        
        return {
          id: i + 1 + (historyPage.value - 1) * 10,
          user_id: Math.floor(Math.random() * 5) + 1,
          user_name: users[Math.floor(Math.random() * users.length)],
          action: actions[Math.floor(Math.random() * actions.length)],
          module: modules[Math.floor(Math.random() * modules.length)],
          description: `Acción ${i + 1 + (historyPage.value - 1) * 10} del historial`,
          created_at: date
        };
      });
      
      historyLoading.value = false;
    }, 800);
  } catch (error) {
    console.error('Error al cargar el historial:', error);
    historyLoading.value = false;
  }
};

// Función para filtrar los logs
const filterLogs = () => {
  filteredLogs.value = logs.value.filter(log => {
    const userMatch = !selectedUser.value || log.user_id === selectedUser.value;
    const actionMatch = !selectedAction.value || log.action === selectedAction.value;
    const moduleMatch = !selectedModule.value || log.module === selectedModule.value;
    return userMatch && actionMatch && moduleMatch;
  });
  
  // Ordenar por fecha más reciente primero
  filteredLogs.value.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  
  // Scroll al final del terminal
  setTimeout(() => {
    if (terminalContent.value) {
      terminalContent.value.scrollTop = terminalContent.value.scrollHeight;
    }
  }, 100);
};

// Función para refrescar los logs
const refreshLogs = () => {
  fetchLogs();
};

// Función para formatear fechas
const formatDate = (date) => {
  const d = new Date(date);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
};

// Función para obtener un color basado en el ID del usuario
const getUserColor = (userId) => {
  const colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#00BCD4'];
  return colors[userId % colors.length];
};

// Función para obtener la clase CSS según el tipo de acción
const getActionClass = (action) => {
  const actionClasses = {
    'login': 'action-login',
    'logout': 'action-logout',
    'create': 'action-create',
    'update': 'action-update',
    'delete': 'action-delete',
    'view': 'action-view'
  };
  return actionClasses[action] || '';
};

// Función para obtener el color según el tipo de acción (para chips)
const getActionColor = (action) => {
  const actionColors = {
    'login': 'success',
    'logout': 'grey-darken-1',
    'create': 'primary',
    'update': 'warning',
    'delete': 'error',
    'view': 'purple'
  };
  return actionColors[action] || 'grey';
};

// Cargar datos al montar el componente
onMounted(() => {
  fetchLogs();
  // Cargar el historial solo si se selecciona esa vista
  if (activeView.value === 'history') {
    loadHistoryLogs();
  }
});
</script>

<style scoped>
.terminal-card {
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 8px;
  overflow: hidden;
}

.terminal-container {
  background-color: #1e1e1e;
  color: #f0f0f0;
  font-family: 'Consolas', 'Monaco', monospace;
}

.terminal-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 8px;
}

.terminal-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.terminal-content {
  height: 400px;
  overflow-y: auto;
  padding: 8px 0;
}

.log-entry {
  padding: 4px 0;
  line-height: 1.5;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  white-space: pre-wrap;
  word-break: break-word;
}

.log-timestamp {
  color: #888;
  margin-right: 8px;
  font-size: 0.85em;
}

.log-user {
  font-weight: bold;
  margin-right: 8px;
}

.log-action {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  margin-right: 8px;
  font-size: 0.85em;
}

.log-module {
  color: #7986CB;
  margin-right: 8px;
  font-style: italic;
}

.log-message {
  color: #E0E0E0;
}

/* Estilos para los diferentes tipos de acciones */
.action-login {
  background-color: #2E7D32;
  color: white;
}

.action-logout {
  background-color: #455A64;
  color: white;
}

.action-create {
  background-color: #1976D2;
  color: white;
}

.action-update {
  background-color: #FF8F00;
  color: white;
}

.action-delete {
  background-color: #D32F2F;
  color: white;
}

.action-view {
  background-color: #6A1B9A;
  color: white;
}

/* Estilos para la vista de historial */
.history-card {
  min-height: 400px;
}

/* Estilos para los botones de alternancia */
.toggle-buttons {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.toggle-buttons .v-btn {
  font-weight: 500;
  min-width: 140px;
}
</style>