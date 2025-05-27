<template>
  <div class="profile-container">
    <VCard class="mb-6">
      <VCardTitle class="d-flex align-center">
        <VIcon icon="tabler-user" class="me-2" color="primary" />
        Mi Perfil
      </VCardTitle>
      <VDivider />
      
      <VCardText>
        <VRow>
          <!-- Columna de avatar y datos básicos -->
          <VCol cols="12" md="4">
            <VCard class="text-center pa-6" flat>
              <VAvatar size="150" class="mb-5 profile-avatar mx-auto">
                <VImg v-if="userData.avatar_url" :src="userData.avatar_url" />
                <VIcon v-else size="80" icon="tabler-user" />
              </VAvatar>
              
              <div class="d-flex justify-center mb-5">
                <VBtn
                  color="primary"
                  prepend-icon="tabler-upload"
                  @click="triggerFileInput"
                  size="small"
                  class="mx-auto"
                >
                  Cambiar Imagen
                </VBtn>
                <input
                  type="file"
                  ref="fileInput"
                  accept="image/*"
                  class="d-none"
                  @change="handleFileUpload"
                />
              </div>
              
              <div class="text-h5 font-weight-bold mb-2 text-center text-truncate px-2">
                {{ userData.name }} {{ userData.lastname }}
              </div>
              <div class="text-subtitle-1 text-medium-emphasis mb-3 text-center">
                {{ userData.role?.name || 'Sin rol asignado' }}
              </div>
              <div class="d-flex justify-center mb-5">
                <VChip color="success" size="small">
                  <VIcon start size="16" icon="tabler-check" />
                  Cuenta activa
                </VChip>
              </div>
              
              <VDivider class="my-4" />
              
              <div class="d-flex align-center mb-3 px-2">
                <VIcon icon="tabler-mail" size="20" class="me-3" color="primary" />
                <span class="text-body-1 text-truncate">{{ userData.email }}</span>
              </div>
              
              <div class="d-flex align-center mb-2 px-2">
                <VIcon icon="tabler-calendar" size="20" class="me-3" color="primary" />
                <span class="text-body-1">Miembro desde: {{ formatDate(userData.created_at) }}</span>
              </div>
            </VCard>
          </VCol>
          
          <!-- Columna de formulario de edición -->
          <VCol cols="12" md="8">
            <VCard flat class="pa-4">
              <VTabs v-model="activeTab" class="mb-4" slider-color="primary">
                <VTab value="info" class="font-weight-medium">
                  <VIcon start icon="tabler-user-edit" class="me-2" />
                  Información Personal
                </VTab>
                <VTab value="security" class="font-weight-medium">
                  <VIcon start icon="tabler-lock" class="me-2" />
                  Seguridad
                </VTab>
              </VTabs>
              
              <VDivider />
              
              <VWindow v-model="activeTab" class="mt-6">
                <!-- Pestaña de información personal -->
                <VWindowItem value="info">
                  <VForm @submit.prevent="updateProfile" ref="profileForm">
                    <VRow>
                      <VCol cols="12" md="6">
                        <VTextField
                          v-model="formData.name"
                          label="Nombre"
                          prepend-inner-icon="tabler-user"
                          :rules="[v => !!v || 'El nombre es requerido']"
                          variant="outlined"
                          density="comfortable"
                        />
                      </VCol>
                      
                      <VCol cols="12" md="6">
                        <VTextField
                          v-model="formData.lastname"
                          label="Apellido"
                          prepend-inner-icon="tabler-user"
                          :rules="[v => !!v || 'El apellido es requerido']"
                          variant="outlined"
                          density="comfortable"
                        />
                      </VCol>
                      
                      <VCol cols="12">
                        <VTextField
                          v-model="formData.email"
                          label="Correo Electrónico"
                          prepend-inner-icon="tabler-mail"
                          :rules="[
                            v => !!v || 'El correo es requerido',
                            v => /.+@.+\..+/.test(v) || 'El correo debe ser válido'
                          ]"
                          disabled
                          variant="outlined"
                          density="comfortable"
                        />
                      </VCol>
                      
                      <VCol cols="12">
                        <VTextarea
                          v-model="formData.bio"
                          label="Biografía"
                          prepend-inner-icon="tabler-file-text"
                          rows="3"
                          auto-grow
                          variant="outlined"
                        />
                      </VCol>
                      
                      <VCol cols="12" class="d-flex justify-end mt-2">
                        <VBtn
                          type="submit"
                          color="primary"
                          :loading="isLoading"
                          prepend-icon="tabler-device-floppy"
                        >
                          Guardar Cambios
                        </VBtn>
                      </VCol>
                    </VRow>
                  </VForm>
                </VWindowItem>
                
                <!-- Pestaña de seguridad -->
                <VWindowItem value="security">
                  <VForm @submit.prevent="updatePassword" ref="passwordForm">
                    <VRow>
                      <VCol cols="12">
                        <VTextField
                          v-model="passwordData.current"
                          label="Contraseña Actual"
                          prepend-inner-icon="tabler-lock"
                          :type="showPassword.current ? 'text' : 'password'"
                          :append-inner-icon="showPassword.current ? 'tabler-eye-off' : 'tabler-eye'"
                          @click:append-inner="showPassword.current = !showPassword.current"
                          :rules="[v => !!v || 'La contraseña actual es requerida']"
                          variant="outlined"
                          density="comfortable"
                        />
                      </VCol>
                      
                      <VCol cols="12">
                        <VTextField
                          v-model="passwordData.new"
                          label="Nueva Contraseña"
                          prepend-inner-icon="tabler-lock"
                          :type="showPassword.new ? 'text' : 'password'"
                          :append-inner-icon="showPassword.new ? 'tabler-eye-off' : 'tabler-eye'"
                          @click:append-inner="showPassword.new = !showPassword.new"
                          :rules="[
                            v => !!v || 'La nueva contraseña es requerida',
                            v => v.length >= 8 || 'La contraseña debe tener al menos 8 caracteres'
                          ]"
                          variant="outlined"
                          density="comfortable"
                        />
                      </VCol>
                      
                      <VCol cols="12">
                        <VTextField
                          v-model="passwordData.confirm"
                          label="Confirmar Contraseña"
                          prepend-inner-icon="tabler-lock"
                          :type="showPassword.confirm ? 'text' : 'password'"
                          :append-inner-icon="showPassword.confirm ? 'tabler-eye-off' : 'tabler-eye'"
                          @click:append-inner="showPassword.confirm = !showPassword.confirm"
                          :rules="[
                            v => !!v || 'La confirmación es requerida',
                            v => v === passwordData.new || 'Las contraseñas no coinciden'
                          ]"
                          variant="outlined"
                          density="comfortable"
                        />
                      </VCol>
                      
                      <VCol cols="12" class="d-flex justify-end mt-2">
                        <VBtn
                          type="submit"
                          color="primary"
                          :loading="isLoading"
                          prepend-icon="tabler-key"
                        >
                          Actualizar Contraseña
                        </VBtn>
                      </VCol>
                    </VRow>
                  </VForm>
                </VWindowItem>
              </VWindow>
            </VCard>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>
    
    <!-- Snackbar para notificaciones -->
    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
      location="top"
    >
      {{ snackbar.text }}
      <template v-slot:actions>
        <VBtn
          color="white"
          variant="text"
          @click="snackbar.show = false"
        >
          Cerrar
        </VBtn>
      </template>
    </VSnackbar>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';

// Definir el permiso necesario para visualizar la página
definePage({
  meta: {
    permission: 'view_profile'
  }
});

// Referencias
const fileInput = ref(null);
const profileForm = ref(null);
const passwordForm = ref(null);
const activeTab = ref('info');
const isLoading = ref(false);
const userData = ref({
  id: null,
  name: '',
  lastname: '',
  email: '',
  avatar_url: '',
  role: { name: '' },
  created_at: '',
  bio: ''
});

// Datos del formulario
const formData = reactive({
  name: '',
  lastname: '',
  email: '',
  bio: ''
});

// Datos de contraseña
const passwordData = reactive({
  current: '',
  new: '',
  confirm: ''
});

// Control de visibilidad de contraseñas
const showPassword = reactive({
  current: false,
  new: false,
  confirm: false
});

// Snackbar para notificaciones
const snackbar = reactive({
  show: false,
  text: '',
  color: 'success'
});

// Cargar datos del usuario
onMounted(() => {
  try {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const parsedUserData = JSON.parse(userDataStr);
      userData.value = { ...parsedUserData };
      
      // Inicializar formulario con datos del usuario
      formData.name = parsedUserData.name || '';
      formData.lastname = parsedUserData.lastname || '';
      formData.email = parsedUserData.email || '';
      formData.bio = parsedUserData.bio || '';
    }
  } catch (error) {
    console.error('Error al cargar datos del usuario:', error);
    showSnackbar('Error al cargar datos del usuario', 'error');
  }
});

// Formatear fecha
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date);
};

// Abrir selector de archivos
const triggerFileInput = () => {
  fileInput.value.click();
};

// Manejar carga de archivos
const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validar tipo de archivo
  if (!file.type.match('image.*')) {
    showSnackbar('Por favor selecciona una imagen válida', 'error');
    return;
  }
  
  try {
    isLoading.value = true;
    
    // Aquí iría la lógica para subir la imagen al servidor
    // Por ahora, simulamos una carga exitosa
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Crear URL temporal para previsualización
    const imageUrl = URL.createObjectURL(file);
    userData.value.avatar_url = imageUrl;
    
    showSnackbar('Imagen de perfil actualizada correctamente', 'success');
  } catch (error) {
    console.error('Error al subir la imagen:', error);
    showSnackbar('Error al subir la imagen', 'error');
  } finally {
    isLoading.value = false;
  }
};

// Actualizar perfil
const updateProfile = async () => {
  const { valid } = await profileForm.value.validate();
  
  if (!valid) return;
  
  try {
    isLoading.value = true;
    
    // Aquí iría la lógica para actualizar el perfil en el servidor
    // Por ahora, simulamos una actualización exitosa
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Actualizar datos locales
    userData.value.name = formData.name;
    userData.value.lastname = formData.lastname;
    userData.value.bio = formData.bio;
    
    // Actualizar localStorage
    const updatedUser = {
      ...JSON.parse(localStorage.getItem('user')),
      name: formData.name,
      lastname: formData.lastname,
      bio: formData.bio
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    showSnackbar('Perfil actualizado correctamente', 'success');
  } catch (error) {
    console.error('Error al actualizar el perfil:', error);
    showSnackbar('Error al actualizar el perfil', 'error');
  } finally {
    isLoading.value = false;
  }
};

// Actualizar contraseña
const updatePassword = async () => {
  const { valid } = await passwordForm.value.validate();
  
  if (!valid) return;
  
  try {
    isLoading.value = true;
    
    // Aquí iría la lógica para actualizar la contraseña en el servidor
    // Por ahora, simulamos una actualización exitosa
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Limpiar campos de contraseña
    passwordData.current = '';
    passwordData.new = '';
    passwordData.confirm = '';
    
    showSnackbar('Contraseña actualizada correctamente', 'success');
  } catch (error) {
    console.error('Error al actualizar la contraseña:', error);
    showSnackbar('Error al actualizar la contraseña', 'error');
  } finally {
    isLoading.value = false;
  }
};

// Mostrar notificación
const showSnackbar = (text, color = 'success') => {
  snackbar.text = text;
  snackbar.color = color;
  snackbar.show = true;
};
</script>

<style scoped>
.profile-avatar {
  border: 4px solid rgba(var(--v-theme-primary), 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
