<template>
  <div>
    <VCard title="Especialidades">
      <VCardText class="d-flex flex-wrap gap-4">
        <div class="d-flex align-center justify-space-between" style="width: 100%">
          <div>
            <!-- 👉 Search  -->
            <VTextField 
              v-model="searchQuery" 
              placeholder="Buscar especialidad" 
              style="inline-size: 300px;"
              density="compact" 
              clearable
              prepend-inner-icon="ri-search-line"
              @update:model-value="filterData"
            />
          </div>

          <div>
            <VBtn v-if="canCreateSpecialty" color="primary" prepend-icon="ri-add-line"
              @click="isAddSpecialtyDialogVisible = true">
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
        <VDataTable
          :headers="headers"
          :items="filteredData"
          :items-per-page="5"
          class="text-no-wrap"
          expand-on-click
        >
          <!-- Expanded Row Data -->
          <template #expanded-row="slotProps">
            <tr class="v-data-table__tr">
              <td :colspan="headers.length">
                <div class="pa-4">
                  <div class="d-flex flex-wrap gap-2">
                    <VChip
                      color="primary"
                      class="ma-1 pa-2"
                      variant="flat"
                      @click="openAddSubspecialtyDialog(slotProps.item)"
                    >
                      <VIcon start icon="ri-add-line" size="18" class="me-1" />
                      Añadir
                    </VChip>
                    <template v-if="slotProps.item.subspecialties && slotProps.item.subspecialties.length > 0">
                      <VChip
                        v-for="subspecialty in slotProps.item.subspecialties"
                        :key="subspecialty.id"
                        color="primary"
                        variant="outlined"
                        class="ma-1 subspecialty-chip"
                        :title="subspecialty.description || ''"
                      >
                        <span class="subspecialty-name">{{ subspecialty.name }}</span>
                        <template #append>
                          <VIcon
                            size="16"
                            icon="ri-delete-bin-line"
                            class="delete-icon ms-1"
                            @click.stop="openDeleteSubspecialtyDialog(subspecialty, slotProps.item)"
                          />
                        </template>
                      </VChip>
                    </template>
                    <div v-else class="text-subtitle-2 text-medium-emphasis">
                      No hay subespecialidades registradas
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>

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
                v-if="canEditSpecialty"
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
                v-if="canDeleteSpecialty"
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

    <!-- Add Specialty Dialog -->
    <VDialog v-model="isAddSpecialtyDialogVisible" max-width="500" persistent>
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center">
          <span>Añadir Nueva Especialidad</span>
          <VBtn icon variant="text" color="secondary" @click="isAddSpecialtyDialogVisible = false">
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <VForm @submit.prevent="addSpecialty">
            <VTextField
              v-model="newSpecialty.name"
              label="Nombre de la especialidad"
              placeholder="Ej: Cardiología"
              variant="outlined"
              density="comfortable"
              class="mb-4"
              required
            />
            <VTextarea
              v-model="newSpecialty.description"
              label="Descripción"
              placeholder="Ingrese una descripción para esta especialidad"
              variant="outlined"
              density="comfortable"
              rows="3"
              class="mb-4"
            />
            <VSwitch
              v-model="newSpecialty.is_active"
              label="Especialidad activa"
              color="success"
              hide-details
            />
          </VForm>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn variant="outlined" color="secondary" @click="isAddSpecialtyDialogVisible = false" class="me-3">
            Cancelar
          </VBtn>
          <VBtn color="primary" @click="addSpecialty" :loading="isLoading">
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
          <p>¿Está seguro que desea eliminar la especialidad <strong>{{ specialtyToDelete?.name }}</strong>?</p>
          <p class="text-caption text-red">Esta acción no se puede deshacer.</p>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn variant="outlined" color="secondary" @click="isDeleteDialogVisible = false" class="me-3">
            Cancelar
          </VBtn>
          <VBtn color="error" @click="deleteSpecialty" :loading="isLoading">
            Eliminar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Edit Specialty Dialog -->
    <VDialog v-model="isEditDialogVisible" max-width="500" persistent>
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center">
          <span>Editar Especialidad</span>
          <VBtn icon variant="text" color="secondary" @click="isEditDialogVisible = false">
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <VForm @submit.prevent="updateSpecialty">
            <VTextField
              v-model="editingSpecialty.name"
              label="Nombre de la especialidad"
              placeholder="Ej: Cardiología"
              variant="outlined"
              density="comfortable"
              class="mb-4"
              required
            />
            <VTextarea
              v-model="editingSpecialty.description"
              label="Descripción"
              placeholder="Ingrese una descripción para esta especialidad"
              variant="outlined"
              density="comfortable"
              rows="3"
              class="mb-4"
            />
            <VSwitch
              v-model="editingSpecialty.is_active"
              label="Especialidad activa"
              color="success"
              hide-details
            />
          </VForm>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn variant="outlined" color="secondary" @click="isEditDialogVisible = false" class="me-3">
            Cancelar
          </VBtn>
          <VBtn color="primary" @click="updateSpecialty" :loading="isLoading">
            Guardar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Add Subspecialty Dialog -->
    <VDialog v-model="isAddSubspecialtyDialogVisible" max-width="500" persistent>
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center">
          <span>Subespecialidad para {{ selectedSpecialty?.name }}</span>
          <VBtn icon variant="text" color="secondary" @click="isAddSubspecialtyDialogVisible = false">
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <VForm @submit.prevent="addSubspecialty">
            <VTextField
              v-model="newSubspecialty.name"
              label="Nombre de la subespecialidad"
              placeholder="Ej: Cardiología pediátrica"
              variant="outlined"
              density="comfortable"
              class="mb-4"
              required
            />
            <VTextarea
              v-model="newSubspecialty.description"
              label="Descripción"
              placeholder="Ingrese una descripción para esta subespecialidad"
              variant="outlined"
              density="comfortable"
              rows="3"
              class="mb-4"
            />
          </VForm>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn variant="outlined" color="secondary" @click="isAddSubspecialtyDialogVisible = false" class="me-3">
            Cancelar
          </VBtn>
          <VBtn color="primary" @click="addSubspecialty" :loading="isLoading">
            Guardar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Delete Subspecialty Dialog -->
    <VDialog v-model="isDeleteSubspecialtyDialogVisible" max-width="500" persistent>
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center">
          <span>Confirmar eliminación</span>
          <VBtn icon variant="text" color="secondary" @click="isDeleteSubspecialtyDialogVisible = false">
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <p>¿Está seguro que desea deshabilitar la subespecialidad <strong>{{ subspecialtyToDelete?.name }}</strong>?</p>
          <p class="text-caption text-red">Esta acción no se puede deshacer.</p>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn variant="outlined" color="secondary" @click="isDeleteSubspecialtyDialogVisible = false" class="me-3">
            Cancelar
          </VBtn>
          <VBtn color="error" @click="deleteSubspecialty" :loading="isLoading">
            Deshabilitar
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

// Permisos específicos para especialidades
const canViewSpecialty = userPermissions.includes("view_specialty");
const canCreateSpecialty = userPermissions.includes("create_specialty");
const canEditSpecialty = userPermissions.includes("edit_specialty");
const canDeleteSpecialty = userPermissions.includes("delete_specialty");

// Referencias para la funcionalidad
const specialties = ref([]);
const searchQuery = ref('');
const isAddSpecialtyDialogVisible = ref(false);
const isEditDialogVisible = ref(false);
const isDeleteDialogVisible = ref(false);
const specialtyToDelete = ref(null);
const isLoading = ref(false);
const newSpecialty = ref({
  name: '',
  description: '',
  is_active: true
});
const editingSpecialty = ref({
  id: null,
  name: '',
  description: '',
  is_active: true
});

// Referencias para subespecialidades
const isAddSubspecialtyDialogVisible = ref(false);
const selectedSpecialty = ref(null);
const newSubspecialty = ref({
  name: '',
  description: '',
  specialty_id: null
});

// Referencias para eliminar subespecialidad
const isDeleteSubspecialtyDialogVisible = ref(false);
const subspecialtyToDelete = ref(null);
const specialtyOfSubspecialtyToDelete = ref(null);

// Filtrado de datos
const filteredData = computed(() => {
  if (!searchQuery.value) return specialties.value;
  
  const query = searchQuery.value.toLowerCase();
  return specialties.value.filter(item => 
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
    title: '',
    key: 'data-table-expand',
  },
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

// Función para obtener las especialidades
const fetchSpecialties = async () => {
  try {
    const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/specialties', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching specialties:', response);
      }
    });
    
    console.log('Specialties response:', response);
    
    if (response && response.data && Array.isArray(response.data)) {
      specialties.value = response.data;
    } else if (response && Array.isArray(response)) {
      specialties.value = response;
    } else {
      console.warn('Unexpected response format for specialties:', response);
      specialties.value = [];
    }
  } catch (error) {
    console.error('Failed to fetch specialties:', error);
    specialties.value = [];
  }
};

onMounted(() => {
  fetchSpecialties();
});

// Validación de permisos para acceder a la página
definePage({
  meta: {
    permission: 'view_specialty'
  },
});

// Función para añadir una nueva especialidad
const addSpecialty = async () => {
  if (!newSpecialty.value.name.trim()) return;
  
  isLoading.value = true;
  try {
    const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/create/specialties', {
      method: 'POST',
      body: newSpecialty.value,
      onResponseError({ response }) {
        console.error('Error adding specialty:', response);
      }
    });
    
    // Refresh the specialties list
    await fetchSpecialties();
    
    // Reset form and close dialog
    newSpecialty.value = { name: '', description: '', is_active: true };
    isAddSpecialtyDialogVisible.value = false;
  } catch (error) {
    console.error('Failed to add specialty:', error);
  } finally {
    isLoading.value = false;
  }
};

// Función para abrir el diálogo de confirmación de eliminación
const openDeleteDialog = (item) => {
  specialtyToDelete.value = item;
  isDeleteDialogVisible.value = true;
};

// Función para eliminar una especialidad
const deleteSpecialty = async () => {
  if (!specialtyToDelete.value) return;
  
  isLoading.value = true;
  try {
    const response = await $api(`/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/delete/specialties`, {
      method: 'POST',
      body: { id: specialtyToDelete.value.id },
      onResponseError({ response }) {
        console.error('Error deleting specialty:', response);
      }
    });
    
    // Refresh the specialties list
    await fetchSpecialties();
    
    // Close dialog
    isDeleteDialogVisible.value = false;
    specialtyToDelete.value = null;
  } catch (error) {
    console.error('Failed to delete specialty:', error);
  } finally {
    isLoading.value = false;
  }
};

// Función para abrir el diálogo de edición
const openEditDialog = (item) => {
  editingSpecialty.value = { ...item };
  isEditDialogVisible.value = true;
};

// Función para actualizar una especialidad
const updateSpecialty = async () => {
  if (!editingSpecialty.value.name.trim() || !editingSpecialty.value.id) return;
  
  isLoading.value = true;
  try {
    const response = await $api(`/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/update/specialties`, {
      method: 'POST',
      body: editingSpecialty.value,
      onResponseError({ response }) {
        console.error('Error updating specialty:', response);
      }
    });
    
    // Refresh the specialties list
    await fetchSpecialties();
    
    // Close dialog
    isEditDialogVisible.value = false;
  } catch (error) {
    console.error('Failed to update specialty:', error);
  } finally {
    isLoading.value = false;
  }
};

// Función para abrir el diálogo de añadir subespecialidad
const openAddSubspecialtyDialog = (specialty) => {
  selectedSpecialty.value = specialty;
  newSubspecialty.value.specialty_id = specialty.id;
  isAddSubspecialtyDialogVisible.value = true;
};

// Función para añadir una subespecialidad
const addSubspecialty = async () => {
  if (!newSubspecialty.value.name.trim()) return;
  
  isLoading.value = true;
  try {
    const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/create/subspecialty', {
      method: 'POST',
      body: newSubspecialty.value,
      onResponseError({ response }) {
        console.error('Error adding subspecialty:', response);
      }
    });
    
    // Reset form and close dialog
    newSubspecialty.value = { name: '', description: '', specialty_id: null };
    isAddSubspecialtyDialogVisible.value = false;
    selectedSpecialty.value = null;
    
    // Opcional: Actualizar la lista de especialidades para mostrar las subespecialidades
    await fetchSpecialties();
  } catch (error) {
    console.error('Failed to add subspecialty:', error);
  } finally {
    isLoading.value = false;
  }
};

// Función para abrir el diálogo de eliminar subespecialidad
const openDeleteSubspecialtyDialog = (subspecialty, specialty) => {
  subspecialtyToDelete.value = subspecialty;
  specialtyOfSubspecialtyToDelete.value = specialty;
  isDeleteSubspecialtyDialogVisible.value = true;
};

// Función para eliminar una subespecialidad
const deleteSubspecialty = async () => {
  if (!subspecialtyToDelete.value || !specialtyOfSubspecialtyToDelete.value) return;
  
  isLoading.value = true;
  try {
    const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/delete/subspecialty', {
      method: 'POST',
      body: {
        subspecialty_id: subspecialtyToDelete.value.id,
        specialty_id: specialtyOfSubspecialtyToDelete.value.id
      },
      onResponseError({ response }) {
        console.error('Error deleting subspecialty:', response);
      }
    });
    
    // Reset y cerrar diálogo
    isDeleteSubspecialtyDialogVisible.value = false;
    subspecialtyToDelete.value = null;
    specialtyOfSubspecialtyToDelete.value = null;
    
    // Actualizar la lista de especialidades
    await fetchSpecialties();
  } catch (error) {
    console.error('Failed to delete subspecialty:', error);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.subspecialty-chip {
  transition: all 0.3s ease;
  max-width: fit-content;
  padding-right: 0 !important;
}

.subspecialty-chip:hover {
  padding-right: 12px !important;
}

.subspecialty-name {
  white-space: nowrap;
}

.delete-icon {
  opacity: 0;
  width: 0;
  overflow: hidden;
  transition: all 0.3s ease;
  margin: 0 !important;
}

.delete-icon:hover {
  color: rgb(var(--v-theme-error));
}

.subspecialty-chip:hover .delete-icon {
  opacity: 1;
  width: 16px;
  margin-left: 4px !important;
}
</style>
