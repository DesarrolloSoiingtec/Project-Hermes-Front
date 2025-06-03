<template>
    <div>
      <VCard title="Servicios">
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
              <VBtn v-if="canCreateServices" color="primary" prepend-icon="ri-add-line"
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
            
            <template #item.min_age="{ item }">
              <span>{{ formatAge(item.min_age) }}</span>
            </template>
            
            <template #item.max_age="{ item }">
              <span>{{ formatAge(item.max_age) }}</span>
            </template>
            
            <template #item.gender="{ item }">
              <span>{{ formatGender(item.gender) }}</span>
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
                  v-if="canEditServices"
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
                  v-if="canDeleteServices"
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
      <VDialog v-model="isAddServiceDialogVisible" max-width="700" persistent>
        <VCard>
          <VCardTitle class="d-flex justify-space-between align-center">
            <span>Añadir Nuevo Servicio</span>
            <VBtn icon variant="text" color="secondary" @click="isAddServiceDialogVisible = false">
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
          <VCardText>
            <VForm @submit.prevent="addService">
              <VRow>
                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newService.name"
                    label="Nombre del servicio"
                    placeholder="Ej: Consulta General"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                    required
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newService.concept"
                    label="Concepto de servicio"
                    :items="conceptOptions"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                    required
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newService.level"
                    label="Nivel"
                    :items="levelOptions"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newService.gender"
                    label="Género"
                    :items="['Ambos', 'Masculino', 'Femenino']"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newService.min_age"
                    label="Edad mínima"
                    :items="ageOptions"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newService.max_age"
                    label="Edad máxima"
                    :items="ageOptions"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12">
                  <VTextField
                    v-model="newService.cups"
                    label="CUPS"
                    placeholder="Ej: 890201"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
              </VRow>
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
      <VDialog v-model="isEditDialogVisible" max-width="700" persistent>
        <VCard>
          <VCardTitle class="d-flex justify-space-between align-center">
            <span>Editar Concepto</span>
            <VBtn icon variant="text" color="secondary" @click="isEditDialogVisible = false">
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
          <VCardText>
            <VForm @submit.prevent="updateService">
              <VRow>
                <VCol cols="12" md="6">
                  <VTextField
                    v-model="editingService.name"
                    label="Nombre del servicio"
                    placeholder="Ej: Consulta General"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                    required
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="editingService.concept"
                    label="Concepto de servicio"
                    :items="conceptOptions"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                    required
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="editingService.level"
                    label="Nivel"
                    :items="levelOptions"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="editingService.gender"
                    label="Género"
                    :items="['Masculino', 'Femenino', 'Ambos']"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="editingService.min_age"
                    label="Edad mínima"
                    :items="ageOptions"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    v-model="editingService.max_age"
                    label="Edad máxima"
                    :items="ageOptions"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
                <VCol cols="12">
                  <VTextField
                    v-model="editingService.cups"
                    label="CUPS"
                    placeholder="Ej: 890201"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                  />
                </VCol>
              </VRow>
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
  
  // Permisos específicos para servicios
  const canViewServices = userPermissions.includes("view_services");
  const canCreateServices = userPermissions.includes("create_services");
  const canEditServices = userPermissions.includes("edit_services");
  const canDeleteServices = userPermissions.includes("delete_services");
  
  // Referencias para la funcionalidad
  const services = ref([]);
  const searchQuery = ref('');
  const isAddServiceDialogVisible = ref(false);
  const isEditDialogVisible = ref(false);
  const isDeleteDialogVisible = ref(false);
  const serviceToDelete = ref(null);
  const isLoading = ref(false);
  
  // Opciones para los selectores
  const ageOptions = ref([]);
  const conceptOptions = ref([]);
  
  // Opciones para el selector de nivel
  const levelOptions = [
  'Primer nivel (baja complejidad)',
  'Segundo nivel (mediana complejidad)',
  'Tercer nivel (alta complejidad)'
  ];
  
  // Función para obtener los conceptos de servicio
  const fetchServiceConcepts = async () => {
    try {
      const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/concept/services', {
        method: 'GET',
        onResponseError({ response }) {
          console.error('Error fetching service concepts:', response);
        }
      });
      
      console.log('Service concepts response:', response);
      
      if (response && response.data && Array.isArray(response.data)) {
        conceptOptions.value = response.data;
      } else if (response && Array.isArray(response)) {
        conceptOptions.value = response;
      } else {
        console.warn('Unexpected response format for service concepts:', response);
        conceptOptions.value = [];
      }
    } catch (error) {
      console.error('Failed to fetch service concepts:', error);
      conceptOptions.value = [];
    }
  };
  
  // Función para generar las opciones de edad
  const generateAgeOptions = () => {
    const options = [];
    
    // Agregar opciones de 0 a 11 meses (eliminamos 12 meses ya que es igual a 1 año)
    for (let i = 0; i <= 11; i++) {
      options.push({
        value: i / 12, // Valor en años (fracción para meses)
        label: i === 0 ? '0 meses' : i === 1 ? '1 mes' : `${i} meses`
      });
    }
    
    // Agregar opciones de 1 a 120 años
    for (let i = 1; i <= 120; i++) {
      options.push({
        value: i,
        label: i === 1 ? '1 año' : `${i} años`
      });
    }
    
    return options;
  };
  
  // Inicializar las opciones
  onMounted(() => {
    fetchServices();
    fetchServiceConcepts();
    ageOptions.value = generateAgeOptions();
  });
  
  const newService = ref({
    name: '',
    concept: '',
    level: '',
    gender: '',
    min_age: null,
    max_age: null,
    cups: ''
  });
  const editingService = ref({
    id: null,
    name: '',
    concept: '',
    level: '',
    gender: '',
    min_age: null,
    max_age: null,
    cups: '',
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
      title: 'EDAD MÍN.',
      key: 'min_age',
    },
    {
      title: 'EDAD MÁX.',
      key: 'max_age',
    },
    {
      title: 'NIVEL',
      key: 'level',
    },
    {
      title: 'GÉNERO',
      key: 'gender',
    },
    {
      title: 'CUPS',
      key: 'cups',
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
      const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/services', {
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
      permission: 'view_services'
    },
  });
  
  // Función para añadir un nuevo servicio
  const addService = async () => {
    if (!newService.value.name.trim()) return;
    
    isLoading.value = true;
    try {
      // Procesar las edades para identificar meses
      let minAge = newService.value.min_age;
      let maxAge = newService.value.max_age;
      
      // Si la edad es menor a 1 (es decir, es un valor en meses), añadir '0' al principio
      if (minAge !== null && minAge < 1) {
        minAge = '0' + Math.round(minAge * 12); // Convertir a meses y añadir '0' al principio
      }
      
      if (maxAge !== null && maxAge < 1) {
        maxAge = '0' + Math.round(maxAge * 12); // Convertir a meses y añadir '0' al principio
      }
      
      const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/create/services', {
        method: 'POST',
        body: { 
          name: newService.value.name, 
          concept_id: newService.value.concept, // Enviamos el ID del concepto
          level: newService.value.level,
          gender: newService.value.gender,
          min_age: minAge,
          max_age: maxAge,
          cups: newService.value.cups,
          is_active: true 
        },
        onResponseError({ response }) {
          console.error('Error adding service:', response);
        }
      });
      
      console.log('Service creation response:', response);
      
      // Refresh the services list
      await fetchServices();
      
      // Reset form and close dialog
      newService.value = { 
        name: '',
        concept: '',
        level: '',
        gender: '',
        min_age: null,
        max_age: null,
        cups: ''
      };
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
      const response = await $api(`/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/delete/services`, {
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
    editingService.value = { 
      ...item,
      concept: item.concept_service_id // Mapear el ID del concepto correctamente
    };
    isEditDialogVisible.value = true;
  };
  
  // Función para actualizar un servicio
  const updateService = async () => {
    if (!editingService.value.name.trim() || !editingService.value.id) return;
    
    isLoading.value = true;
    try {
      // Procesar las edades para identificar meses
      let minAge = editingService.value.min_age;
      let maxAge = editingService.value.max_age;
      
      // Si la edad es menor a 1 (es decir, es un valor en meses), añadir '0' al principio
      if (minAge !== null && minAge < 1) {
        minAge = '0' + Math.round(minAge * 12); // Convertir a meses y añadir '0' al principio
      }
      
      if (maxAge !== null && maxAge < 1) {
        maxAge = '0' + Math.round(maxAge * 12); // Convertir a meses y añadir '0' al principio
      }
      
      const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/update/services', {
        method: 'POST',
        body: {
          id: editingService.value.id,
          name: editingService.value.name, 
          concept_id: editingService.value.concept, // Enviamos el ID del concepto
          level: editingService.value.level,
          gender: editingService.value.gender,
          min_age: minAge,
          max_age: maxAge,
          cups: editingService.value.cups,
          is_active: editingService.value.is_active 
        },
        onResponseError({ response }) {
          console.error('Error updating service:', response);
        }
      });
      
      console.log('Service update response:', response);
      
      // Actualizar la lista de servicios
      await fetchServices();
      
      // Cerrar el diálogo
      isEditDialogVisible.value = false;
      editingService.value = {
        id: null,
        name: '',
        concept: '',
        level: '',
        gender: '',
        min_age: null,
        max_age: null,
        cups: '',
        is_active: true
      };
    } catch (error) {
      console.error('Failed to update service:', error);
    } finally {
      isLoading.value = false;
    }
  };

    // Función para formatear la edad
    const formatAge = (age) => {
    if (!age) return '-';
    
    // Si la edad comienza con '0', es un valor en meses
    if (typeof age === 'string' && age.startsWith('0')) {
      const months = parseInt(age.substring(1));
      return months === 1 ? '1 mes' : `${months} meses`;
    }
    
    // Si es un número o una cadena que representa un número, es un valor en años
    return age === 1 ? '1 año' : `${age} años`;
  };
  
  // Función para formatear el género
  const formatGender = (gender) => {
    if (!gender) return '-';
    
    switch (gender) {
      case 'M':
        return 'Masculino';
      case 'F':
        return 'Femenino';
      case 'A':
        return 'Ambos';
      default:
        return gender;
    }
  };
  </script>
  
  