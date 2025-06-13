<script setup>
import { ref, onMounted } from 'vue';
import { PerfectScrollbar } from 'vue3-perfect-scrollbar';
import avatar1 from '@images/avatars/avatar-1.png';

const user = ref(null);
const isPasswordVisible = ref(false);
const FILE_AVATAR = ref(null);
const IMAGEN_PREVIZUALIZA = ref(null);
const loading = ref(false);
const success = ref(null);
const error = ref(null);

const form = ref({
  name: '',
  lastname: '',
  email: '',
  phone: '',
  type_document: '',
  document_number: '',
  birthday: '',
  gender: '',
  current_password: '',
  new_password: '',
  confirm_password: '',
});

const genderOptions = [
  { title: 'Masculino', value: 'M' },
  { title: 'Femenino', value: 'F' }
];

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

const updateProfile = async () => {
  loading.value = true;
  error.value = null;
  success.value = null;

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

    // Aquí iría la llamada a la API para actualizar el perfil
    // const response = await axios.post('/api/profile/update', formData);
    
    success.value = 'Perfil actualizado exitosamente';
  } catch (err) {
    error.value = 'Error al actualizar el perfil';
    console.error('Error updating profile:', err);
  } finally {
    loading.value = false;
  }
};

const updatePassword = async () => {
  if (form.value.new_password !== form.value.confirm_password) {
    error.value = 'Las contraseñas no coinciden';
    return;
  }

  loading.value = true;
  error.value = null;
  success.value = null;

  try {
    // Aquí iría la llamada a la API para actualizar la contraseña
    // const response = await axios.post('/api/profile/update-password', {
    //   current_password: form.value.current_password,
    //   new_password: form.value.new_password
    // });
    
    success.value = 'Contraseña actualizada exitosamente';
    form.value.current_password = '';
    form.value.new_password = '';
    form.value.confirm_password = '';
  } catch (err) {
    error.value = 'Error al actualizar la contraseña';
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
      name: user.value.name || '',
      lastname: user.value.lastname || '',
      email: user.value.email || '',
      phone: user.value.phone || '',
      type_document: user.value.type_document || '',
      document_number: user.value.document_number || '',
      birthday: user.value.birthday || '',
      gender: user.value.gender || '',
    };
    IMAGEN_PREVIZUALIZA.value = user.value.avatar_url || avatar1;
  }
});
</script>

<template>
  <VCard title="Administrar usuarios">
    <!-- Encabezado del perfil -->
    

    <VDivider />

    <VCardText>
      <VAlert
        v-if="success"
        type="success"
        variant="tonal"
        closable
        class="mb-4"
      >
        {{ success }}
      </VAlert>

      <VAlert
        v-if="error"
        type="error"
        variant="tonal"
        closable
        class="mb-4"
      >
        {{ error }}
      </VAlert>

      <VRow>
        <!-- Columna de Avatar -->
        <VCol cols="12" md="4" class="text-center">
          <VAvatar
            size="150"
            class="mb-4 border elevation-1"
          >
            <VImg
              :src="IMAGEN_PREVIZUALIZA || avatar1"
              cover
            />
          </VAvatar>

          <VFileInput
            label="Cambiar foto de perfil"
            prepend-icon=""
            prepend-inner-icon="ri-upload-2-line"
            accept="image/*"
            density="comfortable"
            variant="outlined"
            @change="loadFile"
            hide-details
            class="mb-4"
          />
        </VCol>

        <!-- Columna de Información Personal -->
        <VCol cols="12" md="8">
          <VForm @submit.prevent="updateProfile">
            <!-- Sección: Información Personal -->
            <div class="d-flex align-center mb-4">
              <VIcon icon="ri-profile-line" class="me-2" color="primary" />
              <h6 class="text-h6 mb-0">Información Personal</h6>
            </div>

            <VRow>
              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.name"
                  label="Nombre"
                  placeholder="Tu nombre"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.lastname"
                  label="Apellido"
                  placeholder="Tu apellido"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.email"
                  label="Correo electrónico"
                  type="email"
                  placeholder="tu@email.com"
                  prepend-inner-icon="ri-mail-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.phone"
                  label="Teléfono"
                  placeholder="Tu número de teléfono"
                  prepend-inner-icon="ri-phone-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.type_document"
                  label="Tipo de Documento"
                  placeholder="Tipo de documento"
                  prepend-inner-icon="ri-article-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.document_number"
                  label="Número de Documento"
                  placeholder="Número de documento"
                  prepend-inner-icon="ri-article-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.birthday"
                  label="Fecha de Nacimiento"
                  type="date"
                  prepend-inner-icon="ri-calendar-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VSelect
                  v-model="form.gender"
                  :items="genderOptions"
                  label="Género"
                  item-title="title"
                  item-value="value"
                  prepend-inner-icon="ri-men-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12">
                <VBtn
                  color="primary"
                  block
                  :loading="loading"
                  type="submit"
                >
                  Actualizar Perfil
                </VBtn>
              </VCol>
            </VRow>
          </VForm>

          <!-- Sección: Cambiar Contraseña -->
          <VDivider class="my-6" />

          <VForm @submit.prevent="updatePassword" class="mt-6">
            <div class="d-flex align-center mb-4">
              <VIcon icon="ri-lock-line" class="me-2" color="primary" />
              <h6 class="text-h6 mb-0">Cambiar Contraseña</h6>
            </div>

            <VRow>
              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.current_password"
                  label="Contraseña Actual"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  prepend-inner-icon="ri-lock-line"
                  :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.new_password"
                  label="Nueva Contraseña"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  prepend-inner-icon="ri-lock-password-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12">
                <VBtn
                  color="primary"
                  block
                  :loading="loading"
                  type="submit"
                  class="mb-4"
                >
                  Actualizar Contraseña
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
</template>

<style scoped>
.profile-card {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
