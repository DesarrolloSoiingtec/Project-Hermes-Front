<template>
    <div>
      <VCard title="Conceptos de servicio">
        <VCardText class="d-flex flex-wrap gap-4">
          <div class="d-flex align-center justify-space-between" style="width: 100%">
            <div>
              <!-- 👉 Search  -->
              <VTextField 
                v-model="searchQuery" 
                placeholder="Buscar concepto de servicio" 
                style="inline-size: 300px;"
                density="compact" 
                clearable
                prepend-inner-icon="ri-search-line"
                @update:model-value="filterData"
              />
            </div>
  
            <div>
              <VBtn v-if="canCreateServiceConcepts" color="primary" prepend-icon="ri-add-line"
                @click="isAddServiceDialogVisible = true">
                Añadir
              </VBtn>
            </div>
          </div>
          
          <!-- Counter pill -->
          <div class="d-flex align-center">
            <span class="text-sm me-2">Total de registros:</span>
            <VChip color="primary" size="small">
              {{ filteredData.length }}
            </VChip>
          </div>
        </VCardText>
        
        <VCardText>
          <!-- Eliminar la barra de carga superior -->
          
          <VDataTable
            :headers="headers"
            :items="filteredData"
            :items-per-page="5"
            class="text-no-wrap"
            :loading="isLoading"
            loading-text="Cargando servicios..."
          >
            <template #item.id="{ item }">
              <span class="text-h6">{{ item.id }}</span>
            </template>
            
            <template #item.is_active="{ item }">
              <VChip
                :color="item.is_active ? 'success' : 'error'"
                size="small"
                label
              >
                {{ item.is_active ? 'Activo' : 'Inactivo' }}
              </VChip>
            </template>
            
            <template #item.actions="{ item }">
              <div class="d-flex gap-2">
                <VBtn
                  v-if="canEditServiceConcepts"
                  size="small"
                  color="primary"
                  icon
                  variant="text"
                  title="Editar"
                  @click="openEditDialog(item)"
                >
                  <VIcon size="20" icon="ri-edit-line" />
                </VBtn>
                <VBtn
                  v-if="canDeleteServiceConcepts"
                  size="small"
                  color="error"
                  icon
                  variant="text"
                  title="Eliminar"
                  @click="openDeleteDialog(item)"
                >
                  <VIcon size="20" icon="ri-delete-bin-line" />
                </VBtn>
              </div>
            </template>
          </VDataTable>
        </VCardText>
      </VCard>
  
      <!-- Add Service Dialog -->
      <VDialog v-model="isAddServiceDialogVisible" max-width="500" persistent>
        <VCard>
          <VCardTitle class="d-flex justify-space-between align-center">
            <span>Añadir Nuevo Concepto</span>
            <VBtn icon variant="text" color="secondary" @click="isAddServiceDialogVisible = false">
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
          <VCardText>
            <VForm @submit.prevent="addService">
              <VTextField
                v-model="newService.name"
                label="Nombre del concepto de Servicio"
                placeholder="Ej: Consulta General"
                variant="outlined"
                density="comfortable"
                class="mb-4"
                required
              />
            </VForm>
          </VCardText>
          <VCardActions>
            <VSpacer />
            <VBtn variant="outlined" color="secondary" @click="isAddServiceDialogVisible = false" class="me-3">
              Cancelar
            </VBtn>
            <VBtn color="primary" @click="addService" :loading="isLoading">
              Guardar
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>
  
      <!-- Delete Confirmation Dialog -->
      <VDialog v-model="isDeleteDialogVisible" max-width="500" persistent>
        <VCard>
          <VCardTitle class="d-flex justify-space-between align-center">
            <span>Confirmar eliminación</span>
            <VBtn icon variant="text" color="secondary" @click="isDeleteDialogVisible = false">
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
          <VCardText>
            <p>¿Está seguro que desea eliminar el concepto: <strong>{{ serviceToDelete?.name }}</strong>?</p>
            <p class="text-caption text-red">Esta acción no se puede deshacer.</p>
          </VCardText>
          <VCardActions>
            <VSpacer />
            <VBtn variant="outlined" color="secondary" @click="isDeleteDialogVisible = false" class="me-3">
              Cancelar
            </VBtn>
            <VBtn color="error" @click="deleteService" :loading="isLoading">
              Eliminar
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>
  
      <!-- Edit Service Dialog -->
      <VDialog v-model="isEditDialogVisible" max-width="500" persistent>
        <VCard>
          <VCardTitle class="d-flex justify-space-between align-center">
            <span>Editar Concepto</span>
            <VBtn icon variant="text" color="secondary" @click="isEditDialogVisible = false">
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
          <VCardText>
            <VForm @submit.prevent="updateService">
              <VTextField
                v-model="editingService.name"
                label="Nombre del concepto"
                placeholder="Ej: Consulta General"
                variant="outlined"
                density="comfortable"
                class="mb-4"
                required
              />
            </VForm>
          </VCardText>
          <VCardActions>
            <VSpacer />
            <VBtn variant="outlined" color="secondary" @click="isEditDialogVisible = false" class="me-3">
              Cancelar
            </VBtn>
            <VBtn color="primary" @click="updateService" :loading="isLoading">
              Guardar
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue';
  
  // Sección para validar si el usuario tiene permiso de acceder a esta vista
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userPermissions = user.permissions || [];
  
  // Permisos específicos para conceptos de servicio
  const canViewServiceConcepts = userPermissions.includes("view_service_concepts");
  const canCreateServiceConcepts = userPermissions.includes("create_service_concepts");
  const canEditServiceConcepts = userPermissions.includes("edit_service_concepts");
  const canDeleteServiceConcepts = userPermissions.includes("delete_service_concepts");
  
  // Referencias para la funcionalidad
  const services = ref([]);
  const searchQuery = ref('');
  const isAddServiceDialogVisible = ref(false);
  const isEditDialogVisible = ref(false);
  const isDeleteDialogVisible = ref(false);
  const serviceToDelete = ref(null);
  const isLoading = ref(false);
  const newService = ref({
    name: ''
  });
  const editingService = ref({
    id: null,
    name: '',
    description: '',
    is_active: true
  });
  
  // Filtrado de datos
  const filteredData = computed(() => {
    if (!searchQuery.value) return services.value;
    
    const query = searchQuery.value.toLowerCase();
    return services.value.filter(item => 
      item.name.toLowerCase().includes(query) || 
      item.id.toString().includes(query)
    );
  });
  
  // Función para filtrar datos (opcional, ya que usamos computed)
  const filterData = () => {
    // Esta función puede quedarse vacía ya que usamos computed,
    // o puedes agregar lógica adicional aquí si es necesario
  };
  
  // Definición de los encabezados de la tabla
  const headers = [
    {
      title: 'ID',
      key: 'id',
    },
    {
      title: 'NOMBRE',
      key: 'name',
    },
    {
      title: 'ESTADO',
      key: 'is_active',
    },
    {
      title: 'ACCIONES',
      key: 'actions',
      sortable: false,
    },
  ]
  
  // Función para obtener los servicios
  const fetchServices = async () => {
    isLoading.value = true;
    try {
      const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/concept/services', {
        method: 'GET',
        onResponseError({ response }) {
          console.error('Error fetching services:', response);
        }
      });
      
      console.log('Services response:', response);
      
      if (response && response.data && Array.isArray(response.data)) {
        services.value = response.data;
      } else if (response && Array.isArray(response)) {
        services.value = response;
      } else {
        console.warn('Unexpected response format for services:', response);
        services.value = [];
      }
    } catch (error) {
      console.error('Failed to fetch services:', error);
      services.value = [];
    } finally {
      isLoading.value = false;
    }
  };
  
  onMounted(() => {
    fetchServices();
  });
  
  // Validación de permisos para acceder a la página
  definePage({
    meta: {
      permission: 'view_service_concepts'
    },
  });
  
  // Función para añadir un nuevo servicio
  const addService = async () => {
    if (!newService.value.name.trim()) return;
    
    isLoading.value = true;
    try {
      const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/create/concept/services', {
        method: 'POST',
        body: { name: newService.value.name, is_active: true },
        onResponseError({ response }) {
          console.error('Error adding service:', response);
        }
      });
      
      // Refresh the services list
      await fetchServices();
      
      // Reset form and close dialog
      newService.value = { name: '' };
      isAddServiceDialogVisible.value = false;
    } catch (error) {
      console.error('Failed to add service:', error);
    } finally {
      isLoading.value = false;
    }
  };
  
  // Función para abrir el diálogo de confirmación de eliminación
  const openDeleteDialog = (item) => {
    serviceToDelete.value = item;
    isDeleteDialogVisible.value = true;
  };
  
  // Función para eliminar un servicio
  const deleteService = async () => {
    if (!serviceToDelete.value) return;
    
    isLoading.value = true;
    try {
      const response = await $api(`/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/delete/concept/services`, {
        method: 'POST',
        body: { id: serviceToDelete.value.id },
        onResponseError({ response }) {
          console.error('Error deleting service:', response);
        }
      });
      
      // Refresh the services list
      await fetchServices();
      
      // Close dialog
      isDeleteDialogVisible.value = false;
      serviceToDelete.value = null;
    } catch (error) {
      console.error('Failed to delete service:', error);
    } finally {
      isLoading.value = false;
    }
  };
  
  // Función para abrir el diálogo de edición
  const openEditDialog = (item) => {
    editingService.value = { ...item };
    isEditDialogVisible.value = true;
  };
  
  // Función para actualizar un servicio
  const updateService = async () => {
    if (!editingService.value.name.trim() || !editingService.value.id) return;
    
    isLoading.value = true;
    try {
      const response = await $api(`/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/update/concept/services`, {
        method: 'POST',
        body: editingService.value,
        onResponseError({ response }) {
          console.error('Error updating service:', response);
        }
      });
      
      // Refresh the services list
      await fetchServices();
      
      // Close dialog
      isEditDialogVisible.value = false;
    } catch (error) {
      console.error('Failed to update service:', error);
    } finally {
      isLoading.value = false;
    }
  };
  </script>
  
  <style scoped>
  </style>
  