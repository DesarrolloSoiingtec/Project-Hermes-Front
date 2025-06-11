<template>
  <div>
      <VCard title="Administrar usuarios">
          <VCardText class="d-flex flex-wrap gap-4">
              <div class="d-flex align-center">
              <!-- 👉 Search  -->
              <VTextField
                  v-model="searchQuery"
                  placeholder="Buscar usuario"
                  style="inline-size: 300px;"
                  density="compact"
                  class="me-3"
                  @keyup.enter="list"
              />
              <!-- 👉 Role Filter -->
              <VSelect
                  v-model="selectedRole"
                  :items="[{ id: 'all', name: 'Todos' }, ...roles]"
                  item-title="name"
                  item-value="id"
                  placeholder="Filtrar por rol"
                  style="inline-size: 200px;"
                  density="compact"
                  @update:model-value="list"
              />
              </div>
  
              <VSpacer />
  
              <div class="d-flex gap-x-4 align-center">
                  <VBtn v-if="canCreateUser"
                      color="primary"
                      prepend-icon="ri-add-line"
                      @click="isAddStaffDialogVisible = !isAddStaffDialogVisible"
                  >
                      Añadir
                  </VBtn>
              </div>
          </VCardText>

          <!-- 👉 Total Records Row -->
          <VCardText class="pt-0">
              <div class="d-flex align-center">
                  <VChip
                      color="primary"
                      size="small"
                      label
                  >
                      Total de registros: {{ filteredTotal }}
                  </VChip>
              </div>
          </VCardText>

          <!-- Add error message display with improved guidance -->
          <VAlert v-if="errorMessage" type="error" class="mb-4 mx-4">
              <p class="mb-2"><strong>{{ errorMessage }}</strong></p>
              <p v-if="errorMessage.includes('Error de configuración')" class="mb-2">
                  Este es un problema técnico que requiere atención del equipo de desarrollo. 
                  Por favor, informe este problema al administrador del sistema.
              </p>
              <VExpansionPanels v-if="errorDetails" variant="accordion">
                  <VExpansionPanel title="Ver detalles del error">
                      <VExpansionPanelText>
                          <pre class="error-details">{{ errorDetails }}</pre>
                      </VExpansionPanelText>
                  </VExpansionPanel>
              </VExpansionPanels>
              <template #append>
                  <div class="d-flex gap-2">
                      <VBtn size="small" variant="text" @click="list">
                          Reintentar
                      </VBtn>
                      <VBtn 
                          v-if="errorMessage.includes('Error de configuración')"
                          size="small" 
                          color="info" 
                          variant="text" 
                          @click="copyErrorDetails"
                      >
                          Copiar detalles
                      </VBtn>
                  </div>
              </template>
          </VAlert>
          
          <!-- Remove the loading overlay -->
          
          <VDataTable
              :headers="headers"
              :items="data"
              :items-per-page="5"
              class="text-no-wrap"
              :loading="isLoading"
          >
              <template #item.id="{ item }">
              <span class="text-h6">{{ item.id }}</span>
              </template>
              
              <template #item.imagen="{ item }">
                  <div class="d-flex align-center">
                      <VAvatar
                      size="32"
                      :color="item.avatar ? '' : 'primary'"
                      :class="item.avatar ? '' : 'v-avatar-light-bg primary--text'"
                      :variant="!item.avatar ? 'tonal' : undefined"
                      >
                      <VImg
                          v-if="item.avatar"
                          :src="item.avatar"
                      />
                          <span
                              v-else
                              class="text-sm"
                              >{{ avatarText(item.full_name) }}</span>
                         
                      </VAvatar> 
                      <!-- <div class="d-flex flex-column ms-3">
                      <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.fullName }}</span>
                      <small>{{ item.post }}</small>
                      </div> -->
                  </div>
              </template>
              <template #item.document_full="{ item }">
                  <div class="d-flex align-center">
                      <div class="d-flex flex-column">
                          <span>{{ item.type_document }} {{ item.document_number }}</span>
                      </div>
                  </div>
              </template>
              
              <template #item.action="{ item }">
                  <div class="d-flex gap-1">
                    <IconBtn
                      v-if="canEditUser"
                      color="warning"
                      size="small"
                      @click="editItem(item)"
                    >
                      <VIcon icon="ri-pencil-line" />
                    </IconBtn>
                    <IconBtn
                      v-if="canEditUser"
                      color="info"
                      size="small"
                      @click="editCredentials(item)"
                    >
                      <VIcon icon="ri-key-line" />
                    </IconBtn>
                    <template v-if="item.is_active===true">
                        <IconBtn
                        v-if="canDeleteUser"
                        color="error"
                        size="small"
                        @click="deleteItem(item)"
                        >
                        <VIcon icon="ri-delete-bin-line" />
                        </IconBtn>
                    </template>
                    <template v-else>
                        <IconBtn
                        v-if="canDeleteUser"
                        color="success"
                        size="small"
                        @click="deleteItem(item)"
                        >
                        <VIcon icon="ri-user-follow-line" />
                        </IconBtn>
                    </template>
                    
                  </div>
                  </template>
          </VDataTable>

          <AddStaffDialog v-if="roles.length > 0" v-model:is-dialog-visible="isAddStaffDialogVisible" :roles="roles" @addUser="addUser" />
          <EditStaffDialog v-if="staff_selected" :userSelected="staff_selected" :roles="roles" v-model:is-dialog-visible="isEditStaffDialogVisible"  @editUser="editUser" />
          <EditCredentialsDialog v-if="staff_selected_credentials" :userSelected="staff_selected_credentials" :roles="roles" v-model:is-dialog-visible="isEditCredentialsDialogVisible" @editUser="editUser" />
          <DeleteStaffDialog v-if="staff_selected_deleted" :userSelected="staff_selected_deleted" @deleteUser="deleteUser" v-model:is-dialog-visible="isDeleteStaffDialogVisible" />
   
  
   
          
      </VCard>


  </div>
</template>

<script setup>
    import { ref, watch, onMounted, computed } from 'vue';
    import EditCredentialsDialog from '@/components/dialogs/settings/staff/EditCredentialsDialog.vue';
    // import data from '@/views/js/datatable'
    const data = ref([]);
    const isLoading = ref(false);
    const errorMessage = ref('');
    const errorDetails = ref('');

    // sección para validad si el usuario tiene permiso de crear un nuevo registro
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userPermissions = user.permissions || [];

    const canCreateUser = userPermissions.includes("create_user"); // 🔹 Verifica si el usuario puede crear
    const canEditUser = userPermissions.includes("edit_user"); // 🔹 Verifica si el usuario puede editar
    const canDeleteUser = userPermissions.includes("delete_user"); // 🔹 Verifica si el usuario puede eliminar

    const headers = [
        {
            title: 'ID',
            key: 'id',
        },
        {
            title: 'Avatar',
            key: 'imagen',
        },
        {
            title: 'Documento',
            key: 'document_full',
        },
        {
            title: 'Nombre y apellido',
            key: 'full_name',
        },
        {
            title: 'Rol',
            key: 'role_name',
        },
        {
            title: 'Correo',
            key: 'email',
        },
        {
            title: 'Telefono',
            key: 'phone',
        },
        {
            title: 'Op',
            key: 'action',
        },
    ]
    const roles = ref([]);
    const avatarText = value => {
        if (!value)
            return ''
        const nameArray = value.split(' ')
        
        return nameArray.map(word => word.charAt(0).toUpperCase()).join('')
    }
    const searchQuery = ref(null);
    const staff_selected = ref(null);
    const staff_selected_deleted = ref(null);
    const staff_selected_credentials = ref(null);
    const isAddStaffDialogVisible = ref(false);
    const isEditStaffDialogVisible = ref(false);
    const isDeleteStaffDialogVisible = ref(false);
    const isEditCredentialsDialogVisible = ref(false);
    const selectedRole = ref(null);

    const list = async () => {
        isLoading.value = true;
        errorMessage.value = '';
        errorDetails.value = '';
        
        try {
            // Add API URL to a variable for easier debugging
            const apiUrl = '/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/list?search=' + (searchQuery.value ? searchQuery.value : '') + 
                          (selectedRole.value ? '&role=' + selectedRole.value : '');
            console.log('Fetching from API URL:', apiUrl);
            
            // Log de la petición GET
            console.log('Iniciando petición GET para obtener usuarios:', {
                url: apiUrl,
                método: 'GET',
                parámetros: {
                    search: searchQuery.value || 'sin filtro',
                    role: selectedRole.value || 'todos los roles'
                }
            });
            
            const resp = await $api(apiUrl, {
                method: 'GET',
                onResponseError({ response }) {
                    console.log('API Error Response:', response);
                    
                    // Check for specific Laravel error patterns
                    if (response && response._data) {
                        if (typeof response._data === 'string') {
                            // Store the full error response for debugging
                            errorDetails.value = response._data;
                            
                            // Extract Laravel error stack trace
                            const stackTraceMatch = response._data.match(/<div class="stack-container">([\s\S]*?)<\/div>/);
                            if (stackTraceMatch && stackTraceMatch[1]) {
                                // Clean up HTML tags for better readability
                                const cleanStackTrace = stackTraceMatch[1]
                                    .replace(/<[^>]*>/g, '')
                                    .replace(/\s+/g, ' ')
                                    .trim();
                                errorDetails.value = cleanStackTrace;
                            }
                            
                            // Check for common Laravel error patterns
                            if (response._data.includes('{closure}()') && response._data.includes('Illuminate\\Support\\Facades\\Request')) {
                                errorMessage.value = 'Error de configuración en el servidor';
                                return;
                            }
                            
                            // Try to extract Laravel error message from HTML response
                            const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/);
                            const fileMatch = response._data.match(/in file <span class="filename">([^<]+)<\/span>/);
                            const lineMatch = response._data.match(/at line <span class="line">(\d+)<\/span>/);
                            
                            if (errorMatch && errorMatch[1]) {
                                errorMessage.value = 'Error del servidor: ' + errorMatch[1].trim();
                                if (fileMatch && fileMatch[1]) {
                                    let errorInfo = 'Archivo: ' + fileMatch[1].trim();
                                    if (lineMatch && lineMatch[1]) {
                                        errorInfo += ' en línea ' + lineMatch[1];
                                    }
                                    errorDetails.value = errorInfo + '\n\n' + errorDetails.value;
                                }
                            } else {
                                // Try to extract error from Laravel debug page title
                                const titleMatch = response._data.match(/<title>(.*?)<\/title>/);
                                if (titleMatch && titleMatch[1] && titleMatch[1].includes('Error')) {
                                    errorMessage.value = 'Error del servidor: ' + titleMatch[1].trim();
                                } else {
                                    errorMessage.value = 'Error al cargar los usuarios. Por favor, intente nuevamente.';
                                }
                            }
                        } else if (typeof response._data === 'object') {
                            // Handle JSON error responses
                            errorMessage.value = response._data.message_text || 'Error al cargar los usuarios';
                            errorDetails.value = JSON.stringify(response._data, null, 2);
                        }
                    } else {
                        errorMessage.value = 'Error al cargar los usuarios. Por favor, intente nuevamente.';
                    }
                }
            });
            
            // Log de la respuesta
            console.log('Datos recibidos de la API:', {
                usuarios: resp.users.data,
                roles: resp.roles,
                rolSeleccionado: selectedRole.value,
                totalRegistros: resp.users.data.length
            });
            
            // Filtrar los datos según el rol seleccionado
            if (selectedRole.value && selectedRole.value !== 'all') {
                data.value = resp.users.data.filter(user => user.role_id === selectedRole.value);
            } else {
                data.value = resp.users.data;
            }
            
            roles.value = resp.roles;
        } catch (error) {
            console.error('Error fetching staff:', error);
            
            errorMessage.value = 'Error de conexión con el servidor';
            errorDetails.value = `Error: ${error.message || 'Error desconocido'}\n\n`;
            
            // Add API server status check
            try {
                const serverStatus = await fetch('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs', { 
                    method: 'GET',
                    mode: 'cors',
                    headers: { 'Content-Type': 'application/json' }
                });
                
                if (!serverStatus.ok) {
                    errorMessage.value = 'El servidor API no está respondiendo correctamente';
                    errorDetails.value += 'Estado del servidor: ' + serverStatus.status + ' ' + serverStatus.statusText;
                }
            } catch (serverCheckError) {
                errorMessage.value = 'No se puede conectar al servidor API';
                errorDetails.value += 'Detalles: El servidor en http://127.0.0.1:2500 no está disponible o no responde.';
            }
        } finally {
            isLoading.value = false;
        }
    }

    const addUser = () => {
        // Recargar la lista completa
        list();
        // Cerrar el diálogo
        isAddStaffDialogVisible.value = false;
    }
    const editUser = () => {
        list();
    }
    const deleteUser = () => {
        list();
    }
    const editItem = (item) => {
        isEditStaffDialogVisible.value = true;
        staff_selected.value = item;
    }

    const deleteItem = (item) => {
        isDeleteStaffDialogVisible.value = true;
        staff_selected_deleted.value = item;
    }

    const editCredentials = (item) => {
        isEditCredentialsDialogVisible.value = true;
        staff_selected_credentials.value = item;
    }

    onMounted(() => {
        list();
    })
    watch(isEditStaffDialogVisible, (event) => {
        console.log(event);
        if(event == false){
            staff_selected.value = null;
        }
    })
    watch(isDeleteStaffDialogVisible, (event) => {
        console.log(event);
        if(event == false){
            staff_selected_deleted.value = null;
        }
    })
    watch(isEditCredentialsDialogVisible, (visible) => {
        if (!visible) {
            staff_selected_credentials.value = null;
        }
    });

    definePage({
        meta: {
            permisssion: 'view_user'
        },
    })
    // Add this method to your script setup
    const copyErrorDetails = () => {
        const errorText = `Error: ${errorMessage.value}\n\nDetalles: ${errorDetails.value}`;
        navigator.clipboard.writeText(errorText)
            .then(() => {
                // You could add a toast notification here if you have a toast system
                console.log('Error details copied to clipboard');
            })
            .catch(err => {
                console.error('Failed to copy error details: ', err);
            });
    }

    // Añadir watch para selectedRole
    watch(selectedRole, (newValue) => {
        console.log('Rol seleccionado:', newValue);
        list(); // Actualizar la lista cuando cambie el rol
    });

    // Añadir computed para el total filtrado
    const filteredTotal = computed(() => {
        return data.value.length;
    });
</script>

<style scoped>
.error-details {
    white-space: pre-wrap;
    word-break: break-word;
    max-height: 300px;
    overflow-y: auto;
    background-color: rgba(0, 0, 0, 0.05);
    padding: 8px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 12px;
}

.loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.8);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 5;
    min-height: 200px;
}

.loading-text {
    color: var(--v-primary-base);
    font-weight: 500;
}
</style>