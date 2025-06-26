<template>
  <div>
    <VCard title="Capacitados">
      <VCardText class="d-flex flex-wrap gap-4">
        <div class="d-flex align-center justify-space-between" style="width: 100%">
          <div>
            <!-- 👉 Search  -->
            <VTextField
              v-model="search"
              placeholder="Nombre, documento, correo o teléfono"
              prepend-inner-icon="ri-search-line"
              class="mb-0"
              style="width: 320px; inline-size: 360px;"
              clearable
              density="compact"
            />
          </div>

          <div>
            <VBtn v-if="canCreateSanctioned" color="primary" prepend-icon="ri-add-line"
              @click="isAddSanctionedDialogVisible = !isAddSanctionedDialogVisible">
              Añadir
            </VBtn>
            <VBtn color="secondary" prepend-icon="ri-upload-cloud-line" class="ml-2"
              @click="isUploadDialogVisible = true">
              Cargar
            </VBtn>
          </div>
        </div>

        <!-- Counter pills -->
        <div class="d-flex align-center gap-4">
          <div class="d-flex align-center">
            <VChip color="primary" size="small" class="cursor-pointer pa-2"
                   :variant="activeFilter === 'all' ? 'elevated' : 'flat'" @click="applyFilter('all')">
              <VIcon size="small" class="me-1">ri-list-check</VIcon>
              Total de registros: {{ totalRecords }}
            </VChip>
          </div>

          <div class="d-flex align-center">
            <VChip color="success" size="small" class="cursor-pointer pa-2"
              :variant="activeFilter === 'completed' ? 'elevated' : 'flat'" @click="applyFilter('completed')">
              <VIcon size="small" class="me-1">ri-check-double-line</VIcon>
              Culminados: {{ completedCount }}
            </VChip>
          </div>

          <div class="d-flex align-center">
            <VChip color="error" size="small" class="cursor-pointer pa-2"
              :variant="activeFilter === 'pending' ? 'elevated' : 'flat'" @click="applyFilter('pending')">
              <VIcon size="small" class="me-1">ri-time-line</VIcon>
              Pendientes: {{ pendingCount }}
            </VChip>
          </div>
        </div>
      </VCardText>

      <VCardText>
        <VDataTable :headers="headers" :items="filteredQuestions" v-model:items-per-page="itemsPerPage"
          v-model:page="currentPage" :total-items="totalItems" class="text-no-wrap" expand-on-click :loading="isLoading"
          loading-text="Cargando usuarios..." @update:options="handleOptionsUpdate" :server-items-length="totalItems">
          <!-- Expanded Row Data -->
          <template #expanded-row="{ item }">
            <tr class="v-data-table__tr">
              <td :colspan="headers.length">
                <div class="pa-4">
                  <VRow>
                    <VCol cols="3">
                      <p class="my-1">
                        <strong>Teléfono:</strong> {{ item.phone }}
                      </p>
                    </VCol>
                    <VCol cols="3">
                      <p class="my-1">
                        <strong>Impuesta:</strong> {{ formatDate(item.createdAt) }}
                      </p>
                    </VCol>
                    <VCol cols="3">
                      <p class="my-1">
                        <strong>Género:</strong> {{ formatGender(item.gender) }}
                      </p>
                    </VCol>
                    <VCol cols="3">
                      <p class="my-1">
                        <strong>Correo:</strong> {{ item.email }}
                      </p>
                    </VCol>
                  </VRow>

                  <!-- Sección de cursos de capacitación -->
                  <VRow v-if="item.trainingCourses && item.trainingCourses.length > 0">
                    <VCol cols="12">
                      <div class="d-flex flex-wrap gap-2">
                        <VChip
                          v-for="course in item.trainingCourses"
                          :key="course.id"
                          color="primary"
                          variant="elevated"
                          class="cursor-pointer"
                          @click="showCourseDetails(course, item)"
                        >
                          {{ course.training_course?.name || 'Curso #' + course.id }}
                        </VChip>
                      </div>
                    </VCol>
                  </VRow>

                  <!-- Mensaje si no hay cursos -->
                  <VRow v-else>
                    <VCol cols="12">
                      <p class="text-subtitle-1 text-medium-emphasis">No hay cursos de capacitación asociados a este
                        usuario.</p>
                    </VCol>
                  </VRow>

                  <!-- Detalles del curso seleccionado -->
                  <VDialog v-model="isCourseDialogVisible" max-width="900" persistent>
                    <VCard class="rounded-lg">
                      <VCardText v-if="selectedCourse" class="pa-6 pt-4">
                        <div class="d-flex justify-space-between align-center mb-4">
                          <VChip :color="getCourseStateColor(selectedCourse.state)" size="small" class="px-3 py-1"
                            prepend-icon="ri-checkbox-circle-line">
                            {{ getCourseStateText(selectedCourse.state) }}
                          </VChip>

                          <VBtn icon variant="text" color="secondary" @click="isCourseDialogVisible = false">
                            <VIcon icon="ri-close-line" />
                          </VBtn>
                        </div>

                        <!-- Información del usuario -->
                        <div class="mb-1">
                          <div class="d-flex align-center">
                            <VIcon icon="ri-user-3-line" color="primary" class="me-2" />
                            <span class="text-subtitle-1 font-weight-medium">
                              {{ selectedUser?.documentType || '' }} {{ selectedUser?.documentNumber || '' }} - {{ selectedUser?.fullName || 'Usuario no disponible' }}
                            </span>
                          </div>
                        </div>

                        <div class="mb-4">
                          <div class="d-flex align-center mb-2">
                            <VIcon icon="ri-book-open-line" color="primary" class="me-2" />
                            <h3 class="text-h5 font-weight-bold mb-0">
                              {{ selectedCourse.training_course?.name || 'No disponible' }}
                            </h3>
                          </div>
                          <VExpansionPanels variant="accordion">
                            <VExpansionPanel>
                              <VExpansionPanelTitle>
                                Descripción del curso
                              </VExpansionPanelTitle>
                              <VExpansionPanelText>
                                <p class="text-body-1 text-medium-emphasis">
                                  {{ selectedCourse.training_course?.description || 'Sin descripción' }}
                                </p>
                              </VExpansionPanelText>
                            </VExpansionPanel>
                          </VExpansionPanels>
                        </div>

                        <VDivider class="mb-4" />

                        <VRow class="row-gap-1">
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-calendar-event-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Fecha de inasistencia:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ formatDate(selectedCourse.date_appointment) }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-calendar-check-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Fecha de Finalización:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ selectedCourse.end_course ?
                              formatDate(selectedCourse.end_course) : 'No finalizado' }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-repeat-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Intentos:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ selectedCourse.attempts || '0' }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-medicine-bottle-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Especialidad:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ getSpecialtyName(selectedCourse.specialty_id) }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-service-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Servicio:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ getServiceName(selectedCourse.service_id) }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-file-list-3-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Motivos:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ getReasonName(selectedCourse.reason_absence_id) }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-user-3-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Médico:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">
                              {{ selectedCourse.medical_id || 'No especificado' }}
                            </p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-hospital-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">APB:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">{{ selectedCourse.apb || 'No especificado' }}</p>
                          </VCol>
                          <VCol cols="12" md="4" class="mb-1 mt-3">
                            <div class="d-flex align-center">
                              <VIcon icon="ri-hand-heart-line" color="primary" class="me-2" />
                              <p class="text-subtitle-1 font-weight-medium mb-0">Convenio:</p>
                            </div>
                            <p class="text-body-1 ms-6 mt-0">
                              {{ getAgreementName(selectedCourse.agreement_patient_id) }}
                            </p>
                          </VCol>

                          <VCol cols="12" v-if="selectedCourse.description">
                            <VCard variant="outlined" class="pa-3 bg-grey-lighten-5">
                              <div class="d-flex align-center mb-2">
                                <VIcon icon="ri-file-text-line" color="primary" class="me-2" />
                                <p class="text-subtitle-1 font-weight-medium mb-0">Observaciones:</p>
                              </div>
                              <p class="text-body-1 mb-0">{{ selectedCourse.description }}</p>
                            </VCard>
                          </VCol>
                        </VRow>
                      </VCardText>
                      <VCardActions class="pa-4 d-flex justify-end">
                        <VBtn 
                          v-if="canDeleteSanctioned"
                          color="error" 
                          variant="tonal" 
                          prepend-icon="ri-delete-bin-6-line"
                          @click="handleUnlinkCourse">
                          Eliminar
                        </VBtn>
                        <VBtn color="primary" variant="tonal" prepend-icon="ri-close-line"
                          @click="isCourseDialogVisible = false">
                          Cerrar
                        </VBtn>
                      </VCardActions>
                    </VCard>
                  </VDialog>
                </div>
              </td>
            </tr>
          </template>

          <!-- full name -->
          <template #item.fullName="{ item }">
            <div class="d-flex align-center">
              <VAvatar size="32" :color="item.avatar ? '' : 'primary'"
                :class="item.avatar ? '' : 'v-avatar-light-bg primary--text'"
                :variant="!item.avatar ? 'tonal' : undefined">
                <VImg v-if="item.avatar" :src="item.avatar" />
                <span v-else class="text-sm">{{ computedAvatarText(item.fullName) }}</span>
              </VAvatar>
              <div class="d-flex flex-column ms-3">
                <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.fullName }}</span>
                <small>{{ item.post }}</small>
              </div>
            </div>
          </template>

          <template #item.status="{ item }">
            <VChip :color="statusVariants[item.status]?.color || 'secondary'" class="font-weight-medium" size="small">
              {{ statusVariants[item.status]?.text || 'Desconocido' }}
            </VChip>
          </template>

          <!-- Document column -->
          <template #item.document="{ item }">
            {{ item.documentType }} {{ item.documentNumber }}
          </template>

          <!-- Add action buttons -->
          <template #item.actions="{ item }">
            <div class="d-flex gap-2">
              <VBtn 
                v-if="canDeleteSanctioned"
                size="small" 
                icon 
                variant="text" 
                color="error" 
                @click.stop="handleDelete(item)"
              >
                <VIcon size="20" icon="ri-delete-bin-line" />
              </VBtn>
              <VBtn 
                v-if="canSendReminders"
                size="small" 
                icon 
                variant="text" 
                color="primary" 
                @click.stop="handleSendMail(item)"
              >
                <VIcon size="20" icon="ri-mail-send-line" />
              </VBtn>
            </div>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>

    <!-- Add the dialog component at the end of the template -->
    <AddTrainedDialog v-model:is-dialog-visible="isAddSanctionedDialogVisible" @addSanctioned="refreshData" />

    <!-- Upload dialog component -->
    <VDialog v-model="isUploadDialogVisible" max-width="600px">
      <UploadUsersBlock @close="isUploadDialogVisible = false" @uploaded="refreshData" />
    </VDialog>

    <!-- Edit dialog component -->
    <EditTrainedDialog v-if="isEditDialogVisible" v-model:is-dialog-visible="isEditDialogVisible"
      :user-data="userToEdit" @userUpdated="refreshData" />

    <!-- Delete Confirmation Dialog -->
    <VDialog v-model="isDeleteDialogVisible" max-width="500px" persistent>
      <VCard>
        <VCardTitle class="text-center pa-4">
          <VIcon icon="ri-question-line" color="primary" size="36" class="mb-2" />
          <h3 class="text-h5 mb-0">Confirmación</h3>
        </VCardTitle>

        <VCardText class="text-center pb-4">
          <p class="mb-0">¿Está seguro que desea eliminar este registro?</p>
          <p v-if="userToDelete" class="font-weight-medium mt-2">
            Se eliminará a: {{ userToDelete.fullName }}
          </p>
        </VCardText>

        <VCardActions class="justify-center pa-4 pt-0">
          <VBtn color="error" variant="text" @click="isDeleteDialogVisible = false">
            Cancelar
          </VBtn>

          <VBtn color="primary" @click="confirmDelete" :loading="isDeleting">
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Diálogo de confirmación para desvincular curso -->
    <VDialog v-model="isUnlinkCourseDialogVisible" max-width="500px" persistent>
      <VCard>
        <VCardTitle class="text-center pa-4">
          <VIcon icon="ri-question-line" color="primary" size="36" class="mb-2" />
          <h3 class="text-h5 mb-0">Confirmación</h3>
        </VCardTitle>

        <VCardText class="text-center pb-4">
          <p class="mb-0">¿Está seguro que desea desvincular este curso del usuario?</p>
          <p v-if="selectedCourse && selectedCourse.training_course" class="font-weight-medium mt-2">
            Se desvinculará el curso: {{ selectedCourse.training_course.name }}
          </p>
        </VCardText>

        <VCardActions class="justify-center pa-4 pt-0">
          <VBtn color="error" variant="text" @click="isUnlinkCourseDialogVisible = false">
            Cancelar
          </VBtn>

          <VBtn color="primary" @click="confirmUnlinkCourse" :loading="isUnlinking">
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
// Definir el permiso necesario para visualizar la página
definePage({
  meta: {
    permission: 'view_sanctioned'
  }
});

import { ref, onMounted, watch, computed, nextTick } from 'vue';
import EditTrainedDialog from '@/components/dialogs/settings/siau/capacitados/EditTrainedDialog.vue';
import UploadUsersBlock from '@/components/dialogs/settings/siau/capacitados/UploadUsersBlock.vue';

// API endpoint constants
const API_ENDPOINTS = {
  GET_USERS: '/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/table/users',
  DELETE_USER: '/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/delete/users'
};

// Document type mapping constants
const DOCUMENT_TYPES = {
  11: 'R.C.',
  12: 'T.I.',
  13: 'C.C.',
  14: 'C.E.',
  15: 'P.',
  16: 'P.P.T.'
};

// Status variant mapping constants
const statusVariants = {
  1: { color: 'error', text: 'Pendiente' },
  2: { color: 'warning', text: 'Pendiente' },
  3: { color: 'success', text: 'Culminado' },
  4: { color: 'warning', text: 'Proceso' }
};

// Agregar una nueva variable para mantener el total real de registros
const totalRecords = ref(0);

// Check user permissions
const user = JSON.parse(localStorage.getItem("user") || "{}");
const userPermissions = user.permissions || [];

// Permisos específicos para sancionados
const canViewSanctioned = userPermissions.includes("view_sanctioned");
const canCreateSanctioned = userPermissions.includes("create_sanctioned");
const canDeleteSanctioned = userPermissions.includes("delete_sanctioned");
const canSendReminders = userPermissions.includes("send_reminders");

// Table state
const tableItems = ref([]);
const totalItems = ref(0);
const isLoading = ref(false);
const currentPage = ref(1);
const itemsPerPage = ref(5);
const sortBy = ref([]);
const search = ref('');

// Dialog states
const isAddSanctionedDialogVisible = ref(false);
const isEditDialogVisible = ref(false);
const isDeleteDialogVisible = ref(false);
const isUnlinkCourseDialogVisible = ref(false); // Nuevo estado para el diálogo de desvinculación
const isUnlinking = ref(false); // Estado para indicar que se está procesando la desvinculación
const isUploadDialogVisible = ref(false); // Estado para el diálogo de carga

// Selected items
const userToEdit = ref(null);
const userToDelete = ref(null);
const isDeleting = ref(false);

// Cache implementation
const cacheStore = ref({});
const cacheTimers = ref({});

// Simple cache implementation
const getCache = (key) => {
  return cacheStore.value[key];
};

const setCache = (key, data, expiryTime) => {
  cacheStore.value[key] = data;

  // Clear previous timer if exists
  if (cacheTimers.value[key]) {
    clearTimeout(cacheTimers.value[key]);
  }

  // Set expiration timer
  cacheTimers.value[key] = setTimeout(() => {
    delete cacheStore.value[key];
    delete cacheTimers.value[key];
  }, expiryTime);
};

// Función para manejar la desvinculación del curso
const handleUnlinkCourse = () => {
  // Cerrar el diálogo de detalles del curso y abrir el de confirmación
  isCourseDialogVisible.value = false;
  isUnlinkCourseDialogVisible.value = true;
};

// Función para confirmar la desvinculación del curso
const confirmUnlinkCourse = async () => {
  if (!selectedCourse.value) return;

  isUnlinking.value = true;

  try {
    // Realizar la petición para desvincular el curso, enviando los ids correctos
    const response = await $api("/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/delete/courseFromUser", {
      method: "POST",
      body: {
        id: selectedCourse.value.id, // id del curso (relación)
        patient_person_id: selectedCourse.value.patient_person_id // id del usuario
      }
    });

    console.log("Curso desvinculado correctamente", response);

    // Refrescar los datos
    refreshData();

    // Cerrar el diálogo de confirmación
    isUnlinkCourseDialogVisible.value = false;
  } catch (error) {
    console.error("Error al desvincular el curso:", error);
  } finally {
    isUnlinking.value = false;
  }
};


const clearCache = (keyPrefix) => {
  // Clear all cache entries that start with the prefix
  Object.keys(cacheStore.value).forEach(key => {
    if (key === keyPrefix || key.startsWith(`${keyPrefix}_`)) {
      delete cacheStore.value[key];

      if (cacheTimers.value[key]) {
        clearTimeout(cacheTimers.value[key]);
        delete cacheTimers.value[key];
      }
    }
  });
};

// Cache key and expiry time
const CACHE_KEY = 'capacitados_users';
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes

// Headers for the table
const headers = [
  { title: '', key: 'data-table-expand' },
  { title: 'NOMBRE', key: 'fullName', sortable: true },
  { title: 'DOCUMENTO', key: 'document', sortable: true },
  { title: 'CORREO', key: 'email', sortable: true },
  { title: 'NACIMIENTO', key: 'startDate', sortable: true },
  { title: 'EDAD', key: 'age', sortable: true },
  { title: 'ESTADO', key: 'status', sortable: true },
  { title: 'ACCIÓN', key: 'actions', sortable: false },
];

// Create debounced search function
const debounceSearch = (() => {
  let timeoutId = null;

  return () => {
    if (timeoutId) clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      currentPage.value = 1; // Reset to first page on new search
      fetchData();
      timeoutId = null;
    }, 300);
  };
})();

// Handle data table options update
const handleOptionsUpdate = (options) => {
  // Options contains page, itemsPerPage, sortBy, etc.
  currentPage.value = options.page;
  itemsPerPage.value = options.itemsPerPage;

  if (options.sortBy && options.sortBy.length) {
    sortBy.value = options.sortBy;
  }

  fetchData();
};

// Referencias para almacenar especialidades y servicios
const specialties = ref([]);
const services = ref([]);
const reasons = ref([]); // Nueva referencia para almacenar los motivos

// Función para obtener el nombre de la especialidad por ID
const getSpecialtyName = (specialtyId) => {
  if (!specialtyId) return 'No especificada';

  const specialty = specialties.value.find(s => s.id === parseInt(specialtyId));
  return specialty ? specialty.name : `ID: ${specialtyId}`;
};

// Función para obtener el nombre del servicio por ID
const getServiceName = (serviceId) => {
  if (!serviceId) return 'No especificado';

  const service = services.value.find(s => s.id === parseInt(serviceId));
  return service ? service.name : `ID: ${serviceId}`;
};

// Función para obtener el nombre del motivo de ausencia por ID|
const getReasonName = (reasonId) => {
  if (!reasonId) return 'No especificado';

  const reason = reasons.value.find(r => r.id === parseInt(reasonId));
  return reason ? reason.name : `ID: ${reasonId}`;
};

// Variables reactivas para médicos y apbs
const doctors = ref([]);
const apbs = ref([]);

// Función para obtener el nombre del médico por ID
const getDoctorName = (id) => {
  if (!id) return 'No especificado';
  const doctor = doctors.value.find(d => d.id == id);
  return doctor ? doctor.name : `ID: ${id}`;
};

// Fetch data with current parameters
const fetchData = async () => {
  isLoading.value = true;

  try {
    // Construct cache key with parameters
    const parameterizedKey = `${CACHE_KEY}_${currentPage.value}_${itemsPerPage.value}_${search.value || ''}_${activeFilter.value}`;

    // Try to get from cache first
    const cachedData = getCache(parameterizedKey);
    if (cachedData) {
      tableItems.value = cachedData.items;
      totalItems.value = cachedData.total;

      // Si es la primera carga o si estamos viendo todos los registros sin filtro,
      // actualizamos el total real
      if (totalRecords.value === 0 || (activeFilter.value === 'all' && !search.value)) {
        totalRecords.value = cachedData.realTotal || cachedData.total;
      }

      isLoading.value = false;
      return;
    }

    // Build query parameters for server pagination, sorting, and filtering
    const params = new URLSearchParams();
    params.append('page', currentPage.value);
    params.append('perPage', itemsPerPage.value);

    if (search.value) {
      params.append('search', search.value);
    }

    // Añadir parámetro de filtro según la píldora seleccionada
    if (activeFilter.value === 'completed') {
      params.append('status', '3'); // Estado 3 = Culminado
    } else if (activeFilter.value === 'pending') {
      params.append('status', '1,2,4'); // Estados 1, 2, 4 = Pendiente, Pendiente, Proceso
    }

    if (sortBy.value && sortBy.value.length) {
      params.append('sortBy', sortBy.value[0].key);
      params.append('sortDesc', sortBy.value[0].order === 'desc' ? '1' : '0');
    }

    // Make API call
    const endpoint = `${API_ENDPOINTS.GET_USERS}?${params.toString()}`;
    const response = await $api(endpoint, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching users:', response);
      }
    });

    // Guardar especialidades y servicios si existen en la respuesta
    if (response && response.specialties && Array.isArray(response.specialties)) {
      specialties.value = response.specialties;
    }

    if (response && response.services && Array.isArray(response.services)) {
      services.value = response.services;
    }

    // Guardar motivos de ausencia si existen en la respuesta
    if (response && response.reason && Array.isArray(response.reason)) {
      reasons.value = response.reason;
    }

    // Process response data
    if (response && response.users && Array.isArray(response.users)) {
      // Nueva estructura con array de users
      const formattedData = response.users.map(user => {
        const userTrainingCourses = response.training_courses ?
          response.training_courses.filter(course => course.patient_person_id == user.id) :
          [];

        return formatUserData({
          ...user,
          trainingCourses: userTrainingCourses
        });
      });

      tableItems.value = formattedData;
      totalItems.value = response.users.length;

      // Si es la primera carga o si estamos viendo todos los registros sin filtro,
      // actualizamos el total real
      if (totalRecords.value === 0 || (activeFilter.value === 'all' && !search.value)) {
        totalRecords.value = response.users.length;
      }

      // Cache the result with the real total
      setCache(parameterizedKey, {
        items: formattedData,
        total: response.users.length,
        realTotal: totalRecords.value || response.users.length
      }, CACHE_EXPIRY);
    } else if (response && Array.isArray(response)) {
      // Estructura anterior (array directo)
      const formattedData = response.map(formatUserData);
      tableItems.value = formattedData;
      totalItems.value = response.length;

      // Si es la primera carga o si estamos viendo todos los registros sin filtro,
      // actualizamos el total real
      if (totalRecords.value === 0 || (activeFilter.value === 'all' && !search.value)) {
        totalRecords.value = response.length;
      }

      // Cache the result with the real total
      setCache(parameterizedKey, {
        items: formattedData,
        total: response.length,
        realTotal: totalRecords.value || response.length
      }, CACHE_EXPIRY);
    } else if (response && response.data && Array.isArray(response.data)) {
      // Estructura con data
      const formattedData = response.data.map(formatUserData);
      tableItems.value = formattedData;
      totalItems.value = response.total || response.data.length;

      // Si es la primera carga o si estamos viendo todos los registros sin filtro,
      // actualizamos el total real
      if (totalRecords.value === 0 || (activeFilter.value === 'all' && !search.value)) {
        totalRecords.value = response.total || response.data.length;
      }

      // Cache the result with the real total
      setCache(parameterizedKey, {
        items: formattedData,
        total: response.total || response.data.length,
        realTotal: totalRecords.value || (response.total || response.data.length)
      }, CACHE_EXPIRY);
    } else {
      console.warn('Unexpected response format for users:', response);
      tableItems.value = [];
      totalItems.value = 0;
    }
  } catch (error) {
    console.error('Failed to fetch users:', error);
    tableItems.value = [];
    totalItems.value = 0;
  } finally {
    isLoading.value = false;
  }
};


// Refresh data 
const refreshData = () => {
  clearCache(CACHE_KEY);
  fetchData();
};

// Format user data for display
const formatUserData = (user) => {
  // Determine status based on completed field
  let status = 1; // Default

  // Manejar el nuevo formato donde completed puede ser un booleano
  if (user.completed === true || user.completed === "true" || user.completed === "1") {
    status = 3; // Sancionado
  } else if (user.completed === "2") {
    status = 4; // Proceso
  } else if (user.completed === "3" || user.completed === false || user.completed === "false") {
    status = 1; // Habilitado
  } else if (user.is_sanctioned) {
    status = 3; // Fallback to Sancionado if is_sanctioned is true
  }

  return {
    id: user.id,
    fullName: `${user.name || ''} ${user.second_name || ''} ${user.lastname || ''} ${user.second_lastname || ''}`.trim(),
    email: user.email_patient || 'No registrado',
    startDate: user.birthday || user.birth_date || 'No registrado',
    age: calculateAge(user.birthday || user.birth_date),
    status: status,
    avatar: user.avatar || null,

    // Document information
    documentType: DOCUMENT_TYPES[user.legal_document_type_id] || 'Desconocido',
    documentNumber: user.document_number || 'No registrado',
    phone: user.phone || 'No registrado',
    gender: user.gender || 'No registrado',
    completed: user.completed || 'No registrado',
    createdAt: user.patient_created_at || null,

    // Información de cursos de capacitación
    trainingCourses: user.trainingCourses || [],

    // Keep the original data for reference
    originalData: user
  };
};

// Format date for display
const formatDate = (dateString) => {
  if (!dateString) return 'No registrada';

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Fecha inválida';

    // Format: DD/MM/YYYY HH:MM
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Error en fecha';
  }
};

// Optimize avatar text generation with computation
const computedAvatarText = (name) => {
  if (!name) return '';

  const nameSplit = name.split(' ');

  if (nameSplit.length >= 2) {
    return (nameSplit[0].charAt(0) + nameSplit[nameSplit.length > 2 ? 2 : 1].charAt(0)).toUpperCase();
  } else if (nameSplit.length === 1) {
    return nameSplit[0].charAt(0).toUpperCase();
  }

  return '';
};

// Handle edit action
const handleEdit = (item) => {
  userToEdit.value = JSON.parse(JSON.stringify(item)); // Create a deep copy
  nextTick(() => {
    isEditDialogVisible.value = true;
  });
};

// Handle delete action
const handleDelete = (item) => {
  userToDelete.value = item;
  isDeleteDialogVisible.value = true;
};

// Confirm delete action
const confirmDelete = async () => {
  if (!userToDelete.value) return;

  isDeleting.value = true;
  try {
    const response = await $api(API_ENDPOINTS.DELETE_USER, {
      method: 'POST',
      body: {
        id: userToDelete.value.id
      },
      onResponseError({ response }) {
        console.error('Error deleting user:', response);
      }
    });

    console.log('Delete user response:', response);

    // Clear cache and refresh data
    clearCache(CACHE_KEY);
    await fetchData();

    // Close the dialog
    isDeleteDialogVisible.value = false;
    userToDelete.value = null;

  } catch (error) {
    console.error('Failed to delete user:', error);
  } finally {
    isDeleting.value = false;
  }
};

const calculateAge = (birthDate) => {
  if (!birthDate) return '';

  try {
    const today = new Date();
    const birth = new Date(birthDate);

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age;
  } catch (error) {
    console.error('Error calculating age:', error);
    return '';
  }
};

// Función para formatear el género
const formatGender = (gender) => {
  if (!gender) return 'No especificado';

  switch (gender.toUpperCase()) {
    case 'M':
      return 'Masculino';
    case 'F':
      return 'Femenino';
    default:
      return gender;
  }
};

// Variables para el diálogo de detalles del curso
const isCourseDialogVisible = ref(false);
const selectedCourse = ref(null);
const selectedUser = ref(null);

// Función para mostrar los detalles del curso
const showCourseDetails = (course, user) => {
  selectedCourse.value = course;
  selectedUser.value = user;
  isCourseDialogVisible.value = true;
};

// Función para obtener el color del estado del curso
const getCourseStateColor = (state) => {
  switch (parseInt(state)) {
    case 1:
      return 'error';
    case 2:
      return 'warning';
    case 3:
      return 'success';
    default:
      return 'secondary';
  }
};

// Función para obtener el texto del estado del curso
const getCourseStateText = (state) => {
  switch (parseInt(state)) {
    case 1:
      return 'Pendiente';
    case 2:
      return 'En proceso';
    case 3:
      return 'Completado';
    default:
      return 'Desconocido';
  }
};

// Clean up cache on component unmount
onMounted(() => {
  fetchData();
  // Obtener médicos
  $api('e8F7g6-H5i4J3-K2l1M0-N9o8P7-Q6r5S4/get/medical/nameFromUser', {
    method: 'GET',
    onResponseError({ response }) {
      console.error('Error obteniendo médicos:', response);
    }
  }).then(response => {
    if (Array.isArray(response)) {
      doctors.value = response;
    }
  }).catch(err => {
    console.error('Error obteniendo médicos:', err);
  });
  // Obtener APB por convenio
  $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/apb/fromAgreementUser',   {
    method: 'GET',
    onResponseError({ response }) {
      console.error('Error obteniendo APB:', response);
    }
  }).then(response => {
    if (response && response.success && Array.isArray(response.data)) {
      apbs.value = response.data;
    }
  }).catch(err => {
    console.error('Error obteniendo APB:', err);
  });
});

// Clean up resources when component is unmounted
onUnmounted(() => {
  // Clear all cache timers
  Object.keys(cacheTimers.value).forEach(key => {
    clearTimeout(cacheTimers.value[key]);
  });
});

// Watch for dialog visibility changes
watch(isAddSanctionedDialogVisible, (newVal, oldVal) => {
  if (oldVal && !newVal) {
    refreshData();
  }
});
// Estado para el filtro activo
const activeFilter = ref('all'); // 'all', 'completed', 'pending'

// Computed properties for counting completed and pending items
const completedCount = computed(() => {
  return tableItems.value.filter(item => item.status === 3).length;
});

const pendingCount = computed(() => {
  return tableItems.value.filter(item => item.status === 1 || item.status === 2 || item.status === 4).length;
});

// Función para aplicar filtro al hacer clic en las píldoras
const applyFilter = (filter) => {
  console.log('Aplicando filtro local:', filter);
  activeFilter.value = filter;

  // Si tenemos todos los datos, podemos filtrar localmente
  if (filter === 'all') {
    // No es necesario hacer nada, fetchData cargará todos los datos
    fetchData();
  } else {
    // Intentar filtrar localmente si ya tenemos los datos
    const allDataCacheKey = `${CACHE_KEY}_${currentPage.value}_${itemsPerPage.value}_${search.value || ''}_all`;
    const allData = getCache(allDataCacheKey);

    if (allData && allData.items && allData.items.length > 0) {
      console.log('Filtrando datos localmente');
      isLoading.value = true;

      // Filtrar los datos localmente
      let filteredItems = [...allData.items];

      if (filter === 'completed') {
        filteredItems = filteredItems.filter(item => item.status === 3);
      } else if (filter === 'pending') {
        filteredItems = filteredItems.filter(item => [1, 2, 4].includes(item.status));
      }

      // Actualizar la tabla con los datos filtrados
      tableItems.value = filteredItems;
      totalItems.value = filteredItems.length;
      isLoading.value = false;
    } else {
      // Si no tenemos los datos en caché, hacemos una solicitud al servidor
      fetchData();
    }
  }
};
// Estado para el envío de correo
const isSendingMail = ref(false);

// Función para manejar el envío de correo
const handleSendMail = async (item) => {
  if (isSendingMail.value) return;
  
  try {
    isSendingMail.value = true;
    
    // Realizar la petición POST al backend
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/send/mail', {
      method: 'POST',
      body: {
        userId: item.id
      },
      onResponseError({ response }) {
        console.error('Error al enviar correo:', response);
        $toast.error('Error al enviar el correo. Por favor, intente nuevamente.');
      }
    });
    
    // Mostrar mensaje de éxito
    $toast.success('Correo enviado exitosamente');
    
  } catch (error) {
    console.error('Error al enviar correo:', error);
    $toast.error('Error al enviar el correo. Por favor, intente nuevamente.');
  } finally {
    isSendingMail.value = false;
  }
};

const filteredQuestions = computed(() => {
  let items = tableItems.value;

  if (search.value.trim() !== '') {
    const term = search.value.trim().toLowerCase();
    items = items.filter(item => {
      return (
        (item.fullName && item.fullName.toLowerCase().includes(term)) ||
        (item.documentNumber && item.documentNumber.toLowerCase().includes(term)) ||
        (item.email && item.email.toLowerCase().includes(term)) ||
        (item.phone && item.phone.toLowerCase().includes(term))
      );
    });
  }

  return items;
});

const agreementsApb = ref([]);

const getAgreementName = (agreementId) => {
  if (!agreementId) return 'No especificado';
  const found = agreementsApb.value.find(a => a.agreement_id == agreementId);
  return found ? found.agreement_name : ` ${agreementId}`;
};

const getApbName = (agreementId) => {
  if (!agreementId) return 'No especificado';
  const found = agreementsApb.value.find(a => a.agreement_id == agreementId);
  return found ? found.apb_name : ` ${agreementId}`;
};
</script>
<style scoped>
/* Component styles go here */
</style>
