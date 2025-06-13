<script setup>
import { ref, onMounted } from 'vue';
import { PerfectScrollbar } from 'vue3-perfect-scrollbar';
import avatar1 from '@images/avatars/avatar-1.png';

const user = ref(null);
const isPasswordVisible = ref(false);
const FILE_AVATAR = ref(null);
const IMAGEN_PREVIZUALIZA = ref(null);
const loading = ref(false);
const showAlert = ref(false);
const alertType = ref('');
const alertMessage = ref('');
const activeTab = ref('personal');

const form = ref({
  username: '',
  name: '',
  nickname: '',
  role: '',
  email: '',
  whatsapp: '',
  website: '',
  telegram: '',
  bio: '',
  current_password: '',
  new_password: '',
});

const genderOptions = [
  { title: 'Masculino', value: 'M' },
  { title: 'Femenino', value: 'F' }
];

const showSuccess = (message) => {
  alertType.value = 'success';
  alertMessage.value = message;
  showAlert.value = true;
};

const showError = (message) => {
  alertType.value = 'error';
  alertMessage.value = message;
  showAlert.value = true;
};

const loadFile = (event) => {
  const file = event.target.files[0];
  if (file) {
    FILE_AVATAR.value = file;
    const reader = new FileReader();
    reader.onload = e => {
      IMAGEN_PREVIZUALIZA.value = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const removePhoto = () => {
  FILE_AVATAR.value = null;
  IMAGEN_PREVIZUALIZA.value = avatar1;
};

const updateProfile = async () => {
  loading.value = true;
  try {
    const formData = new FormData();
    Object.keys(form.value).forEach(key => {
      if (form.value[key]) {
        formData.append(key, form.value[key]);
      }
    });

    if (FILE_AVATAR.value) {
      formData.append('avatar', FILE_AVATAR.value);
    }

    // Aquí iría la llamada a la API
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulación
    showSuccess('Perfil actualizado exitosamente');
  } catch (err) {
    showError('Error al actualizar el perfil');
    console.error('Error updating profile:', err);
  } finally {
    loading.value = false;
  }
};

const updatePassword = async () => {
  if (!form.value.current_password || !form.value.new_password) {
    showError('Por favor complete todos los campos de contraseña');
    return;
  }

  loading.value = true;
  try {
    // Aquí iría la llamada a la API
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulación
    showSuccess('Contraseña actualizada exitosamente');
    form.value.current_password = '';
    form.value.new_password = '';
  } catch (err) {
    showError('Error al actualizar la contraseña');
    console.error('Error updating password:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  const userData = localStorage.getItem('user');
  if (userData) {
    user.value = JSON.parse(userData);
    form.value = {
      ...form.value,
      username: user.value.username || '',
      name: user.value.name || '',
      nickname: user.value.nickname || '',
      role: user.value.role || '',
      email: user.value.email || '',
      whatsapp: user.value.whatsapp || '',
      website: user.value.website || '',
      telegram: user.value.telegram || '',
      bio: user.value.bio || '',
    };
    IMAGEN_PREVIZUALIZA.value = user.value.avatar_url || avatar1;
  }
});
</script>

<template>
  <div class="profile-container">
    <VRow>
      <!-- Columna izquierda: Gestión de cuenta -->
      <VCol cols="12" md="4">
        <VCard class="account-card">
          <VCardTitle class="px-4 py-3 text-subtitle-1">
            Gestión de Cuenta
          </VCardTitle>
          
          <VDivider />
          
          <!-- Sección de Avatar -->
          <VCardText class="text-center pt-6">
            <div class="position-relative d-inline-block">
              <VAvatar
                size="180"
                class="profile-avatar"
              >
                <VImg
                  :src="IMAGEN_PREVIZUALIZA || avatar1"
                  cover
                />
              </VAvatar>
              <VBtn
                icon="ri-close-line"
                variant="tonal"
                size="x-small"
                color="error"
                class="remove-photo-btn"
                v-if="IMAGEN_PREVIZUALIZA !== avatar1"
                @click="removePhoto"
              />
            </div>
            
            <VBtn
              variant="outlined"
              color="primary"
              size="small"
              block
              prepend-icon="ri-upload-2-line"
              class="mt-4"
              @click="$refs.fileInput.click()"
            >
              Subir Foto
            </VBtn>
            <VFileInput
              ref="fileInput"
              v-show="false"
              accept="image/*"
              @change="loadFile"
            />
          </VCardText>

          <VDivider class="my-3" />

          <!-- Sección de Contraseña -->
          <VCardText>
            <VForm @submit.prevent="updatePassword">
              <VTextField
                v-model="form.current_password"
                label="Contraseña Actual"
                :type="isPasswordVisible ? 'text' : 'password'"
                :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
                @click:append-inner="isPasswordVisible = !isPasswordVisible"
                density="comfortable"
                variant="outlined"
                hide-details="auto"
                class="mb-3"
              />

              <VTextField
                v-model="form.new_password"
                label="Nueva Contraseña"
                :type="isPasswordVisible ? 'text' : 'password'"
                density="comfortable"
                variant="outlined"
                hide-details="auto"
                class="mb-3"
              />

              <VBtn
                color="primary"
                type="submit"
                size="small"
                block
                :loading="loading"
              >
                Cambiar Contraseña
              </VBtn>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>

      <!-- Columna derecha: Información del perfil -->
      <VCol cols="12" md="8">
        <VCard class="profile-info-card">
          <VCardTitle class="px-4 py-3 text-subtitle-1">
            Información del Perfil
          </VCardTitle>

          <VDivider />

          <VCardText class="pt-4">
            <VForm @submit.prevent="updateProfile">
              <!-- Información básica -->
              <div class="mb-6">
                <div class="text-subtitle-2 font-weight-medium mb-3">
                  Información Básica
                </div>
                <VRow>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.username"
                      label="Nombre de Usuario"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.name"
                      label="Nombre"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.nickname"
                      label="Apodo"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                  <VCol cols="12" md="6">
                    <VSelect
                      v-model="form.role"
                      label="Rol"
                      :items="['Administrador', 'Usuario', 'Editor']"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                </VRow>
              </div>

              <!-- Información de contacto -->
              <div class="mb-6">
                <div class="text-subtitle-2 font-weight-medium mb-3">
                  Información de Contacto
                </div>
                <VRow>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.email"
                      label="Email"
                      type="email"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.whatsapp"
                      label="WhatsApp"
                      prepend-inner-icon="ri-whatsapp-line"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.website"
                      label="Sitio Web"
                      prepend-inner-icon="ri-global-line"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                  <VCol cols="12" md="6">
                    <VTextField
                      v-model="form.telegram"
                      label="Telegram"
                      prepend-inner-icon="ri-telegram-line"
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                      class="mb-3"
                    />
                  </VCol>
                </VRow>
              </div>

              <!-- Sobre el usuario -->
              <div class="mb-6">
                <div class="text-subtitle-2 font-weight-medium mb-3">
                  Sobre el Usuario
                </div>
                <VTextarea
                  v-model="form.bio"
                  label="Información Biográfica"
                  rows="4"
                  auto-grow
                  density="comfortable"
                  variant="outlined"
                  hide-details="auto"
                  class="mb-3"
                />
              </div>

              <div class="d-flex justify-end">
                <VBtn
                  color="primary"
                  type="submit"
                  size="small"
                  :loading="loading"
                  class="px-6"
                >
                  Guardar Cambios
                </VBtn>
              </div>
            </VForm>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Alertas -->
    <VSnackbar
      v-model="showAlert"
      :color="alertType"
      location="top"
    >
      {{ alertMessage }}
      <template v-slot:actions>
        <VBtn
          variant="text"
          @click="showAlert = false"
        >
          Cerrar
        </VBtn>
      </template>
    </VSnackbar>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
}

.account-card,
.profile-info-card {
  border-radius: 8px;
  background-color: rgb(var(--v-theme-surface));
  box-shadow: 0 2px 6px rgba(var(--v-shadow-key-umbra-color), 0.1);
}

.profile-avatar {
  border: 2px solid rgb(var(--v-theme-surface));
  box-shadow: 0 2px 8px rgba(var(--v-shadow-key-umbra-color), 0.15);
}

.remove-photo-btn {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(25%, -25%);
}

/* Estilos para los campos de formulario */
.v-text-field :deep(.v-field__outline__start),
.v-textarea :deep(.v-field__outline__start) {
  border-color: rgba(var(--v-border-color), 0.15);
}

.v-text-field:hover :deep(.v-field__outline__start),
.v-textarea:hover :deep(.v-field__outline__start) {
  border-color: rgba(var(--v-border-color), 0.3);
}

/* Estilos para los botones */
.v-btn {
  text-transform: none;
  font-weight: 500;
  letter-spacing: normal;
}

/* Ajustes de espaciado */
.v-col {
  padding: 8px 12px;
}
</style> 