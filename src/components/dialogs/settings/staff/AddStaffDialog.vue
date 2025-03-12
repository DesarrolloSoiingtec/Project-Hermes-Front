<script setup>
import { ref, onMounted } from 'vue';

definePage({
    meta: {
        permisssion: 'create_user'
    },
})

const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
  roles: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['update:isDialogVisible', 'addUser']);

const dialogVisibleUpdate = (val) => {
  emit('update:isDialogVisible', val);
};

const form = ref({
  name: '',
  lastname: '',
  email: '',
  phone: '',
  type_document: 'Seleccionar',
  document_number: '',
  birthday: '',
  gender: '',
  role_id: '',
  password: '',
});

const type_documents = [
  'CÉDULA DE CIUDADANÍA',
  'TARJETA DE IDENTIDAD',
  'REGISTRO CIVIL',
  'CÉDULA DE EXTRANJERÍA',
  'PASAPORTE',
  'PERMISO ESPECIAL DE PERMANENCIA',
  'DOCUMENTO DE IDENTIFICACIÓN EXTRANJERO',
  'NÚMERO DE IDENTIFICACIÓN TRIBUTARIA'
];

const genderOptions = [
  { title: 'Masculino', value: 'M' },
  { title: 'Femenino', value: 'F' }
];

const isPasswordVisible = ref(false);
const warning = ref(null);
const success = ref(null);
const error_exists = ref(null);
const error_details = ref(null);
const loading = ref(false);
const FILE_AVATAR = ref(null);
const IMAGEN_PREVIZUALIZA = ref(null);
const rolesList = ref([]);

const url = '/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs';

const store = async () => {
  warning.value = null;
  error_exists.value = null;
  error_details.value = null;
  loading.value = true;

  // Validaciones básicas
  if (!form.value.name) {
    warning.value = "Se debe llenar el nombre del usuario";
    loading.value = false;
    return;
  }
  if (!form.value.lastname) {
    warning.value = "Se debe llenar el apellido del usuario";
    loading.value = false;
    return;
  }
  if (!form.value.email) {
    warning.value = "Se debe llenar el email del usuario";
    loading.value = false;
    return;
  }
  if (!form.value.phone) {
    warning.value = "Se debe llenar el teléfono del usuario";
    loading.value = false;
    return;
  }
  if (!form.value.gender) {
    warning.value = "Se debe llenar el género del usuario";
    loading.value = false;
    return;
  }
  if (!form.value.role_id) {
    warning.value = "Se debe seleccionar un rol para el usuario";
    loading.value = false;
    return;
  }
  if (!form.value.password) {
    warning.value = "Se debe digitar una contraseña para el usuario";
    loading.value = false;
    return;
  }
  if (!FILE_AVATAR.value) {
    warning.value = "Se debe seleccionar un avatar para el usuario";
    loading.value = false;
    return;
  }

  let formData = new FormData();
  formData.append("name", form.value.name);
  formData.append("lastname", form.value.lastname);
  formData.append("email", form.value.email);
  if (form.value.type_document) {
    formData.append("type_document", form.value.type_document);
  }
  if (form.value.document_number) {
    formData.append("document_number", form.value.document_number);
  }
  formData.append("phone", form.value.phone);
  formData.append("gender", form.value.gender);
  formData.append("password", form.value.password);
  formData.append("role_id", form.value.role_id);
  if (form.value.birthday) {
    formData.append("birthday", form.value.birthday);
  }
  formData.append("imagen", FILE_AVATAR.value);

  try {
    const resp = await $api(url, {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        console.log(response);
        error_exists.value = "Error en el servidor al procesar la solicitud";
        if (response && response._data) {
          if (typeof response._data === 'object') {
            error_details.value = JSON.stringify(response._data, null, 2);
          } else if (typeof response._data === 'string') {
            const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/);
            if (errorMatch && errorMatch[1]) {
              error_details.value = errorMatch[1].trim();
            } else {
              error_details.value = response._data.substring(0, 500) + '...';
            }
          }
        }
      }
    });

    if (resp.message == 403) {
      warning.value = resp.message_text;
    } else {
      success.value = "El usuario se ha creado correctamente";
      setTimeout(() => {
        emit('addUser', resp.user);
        emit('update:isDialogVisible', false);
        // Limpiar formulario
        form.value = {
          name: '',
          lastname: '',
          email: '',
          phone: '',
          type_document: 'Seleccionar',
          document_number: '',
          birthday: '',
          gender: '',
          role_id: '',
          password: '',
        };
        FILE_AVATAR.value = null;
        IMAGEN_PREVIZUALIZA.value = null;
        warning.value = null;
        error_exists.value = null;
        success.value = null;
      }, 1500);
    }
  } catch (error) {
    console.log(error);
    error_exists.value = "Error al procesar la solicitud";
    if (error.response && error.response._data) {
      error_details.value =
        typeof error.response._data === 'object'
          ? JSON.stringify(error.response._data, null, 2)
          : error.response._data;
    } else {
      error_details.value = error.message || "Error desconocido";
    }
  } finally {
    loading.value = false;
  }
};

const loadFile = ($event) => {
  const file = $event.target.files[0];
  if (!file) return;
  if (file.type.indexOf("image") < 0) {
    FILE_AVATAR.value = null;
    IMAGEN_PREVIZUALIZA.value = null;
    warning.value = "SOLAMENTE PUEDEN SER ARCHIVOS DE TIPO IMAGEN";
    return;
  }
  warning.value = '';
  FILE_AVATAR.value = file;
  let reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onloadend = () => {
    IMAGEN_PREVIZUALIZA.value = reader.result;
  };
};

onMounted(() => {
  rolesList.value = props.roles;
});
</script>

<template>
  <VDialog :model-value="props.isDialogVisible" max-width="850" @update:model-value="dialogVisibleUpdate">
    <VCard class="add-staff-dialog">
      <!-- Botón para cerrar el diálogo -->
      <DialogCloseBtn variant="text" size="default" @click="emit('update:isDialogVisible', false)" />

      <VCardItem class="pb-0">
        <VCardTitle class="text-h4 text-center mb-2">
          <VIcon icon="ri-user-add-line" size="large" class="me-2" />
          Añadir Nuevo Usuario
        </VCardTitle>
      </VCardItem>

      <VDivider class="my-3" />

      <VCardText>
        <VForm @submit.prevent="store">
          <VRow>
            <!-- Sección de información personal -->
            <VCol cols="12">
              <div class="d-flex align-center mb-2">
                <VIcon icon="ri-profile-line" class="me-2" color="primary" />
                <h6 class="text-h6 mb-0">Información Personal</h6>
              </div>
              <VDivider class="mb-3" />
            </VCol>

            <VCol cols="12" md="6">
              <VTextField label="Nombre" v-model="form.name" placeholder="Ej: Rafael" prepend-inner-icon="ri-user-line" density="comfortable" variant="outlined" />
            </VCol>
            <VCol cols="12" md="6">
              <VTextField label="Apellido" v-model="form.lastname" placeholder="Ej: Mendoza" prepend-inner-icon="ri-user-line" density="comfortable" variant="outlined" />
            </VCol>

            <VCol cols="12" md="4">
              <VTextField label="Teléfono" type="number" v-model="form.phone" placeholder="Ej: 99999999" prepend-inner-icon="ri-phone-line" density="comfortable" variant="outlined" />
            </VCol>
            <VCol cols="12" md="4">
              <VSelect :items="type_documents" v-model="form.type_document" label="Tipo de documento" placeholder="Seleccionar tipo" prepend-inner-icon="ri-file-list-line" density="comfortable" variant="outlined" eager />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField label="N° de documento" type="number" v-model="form.document_number" placeholder="Ej: 12345678" prepend-inner-icon="ri-file-text-line" density="comfortable" variant="outlined" />
            </VCol>

            <!-- Sección de datos adicionales -->
            <VCol cols="12">
              <div class="d-flex align-center mb-2 mt-3">
                <VIcon icon="ri-information-line" class="me-2" color="primary" />
                <h6 class="text-h6 mb-0">Datos Adicionales</h6>
              </div>
              <VDivider class="mb-3" />
            </VCol>

            <VCol cols="12" md="4">
              <AppDateTimePicker v-model="form.birthday" label="Fecha de Nacimiento" placeholder="Seleccionar fecha" prepend-inner-icon="ri-calendar-line" density="comfortable" />
            </VCol>
            <VCol cols="12" md="4">
              <VSelect v-model="form.gender" :items="genderOptions" label="Género" item-title="title" item-value="value" placeholder="Seleccionar género" prepend-inner-icon="ri-men-line" density="comfortable" variant="outlined" eager />
            </VCol>
            <VCol cols="12" md="4">
              <VSelect :items="rolesList" v-model="form.role_id" label="Rol" item-title="name" item-value="id" placeholder="Seleccionar Rol" prepend-inner-icon="ri-shield-user-line" density="comfortable" variant="outlined" eager />
            </VCol>

            <!-- Sección de credenciales -->
            <VCol cols="12">
              <div class="d-flex align-center mb-2 mt-3">
                <VIcon icon="ri-lock-line" class="me-2" color="primary" />
                <h6 class="text-h6 mb-0">Credenciales de Acceso</h6>
              </div>
              <VDivider class="mb-3" />
            </VCol>

            <VCol cols="12" md="6">
              <VTextField v-model="form.email" label="Email" type="email" placeholder="usuario@email.com" prepend-inner-icon="ri-mail-line" density="comfortable" variant="outlined" />
            </VCol>
            <VCol cols="12" md="6">
              <VTextField v-model="form.password" label="Contraseña" placeholder="············" :type="isPasswordVisible ? 'text' : 'password'" prepend-inner-icon="ri-lock-password-line" :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'" @click:append-inner="isPasswordVisible = !isPasswordVisible" density="comfortable" variant="outlined" />
            </VCol>

            <!-- Sección de imagen de perfil -->
            <VCol cols="12">
              <div class="d-flex align-center mb-2 mt-3">
                <VIcon icon="ri-image-line" class="me-2" color="primary" />
                <h6 class="text-h6 mb-0">Imagen de Perfil</h6>
              </div>
              <VDivider class="mb-3" />
            </VCol>

            <VCol cols="12" md="6">
              <VFileInput label="Seleccionar imagen" @change="loadFile($event)" prepend-icon="" prepend-inner-icon="ri-upload-2-line" accept="image/*" density="comfortable" variant="outlined" placeholder="Seleccionar imagen de perfil" hint="Formatos permitidos: JPG, PNG, GIF" persistent-hint />
            </VCol>
            <VCol cols="12" md="6" class="d-flex justify-center align-center">
              <div v-if="IMAGEN_PREVIZUALIZA" class="text-center">
                <VAvatar size="120" class="mb-2 border">
                  <VImg :src="IMAGEN_PREVIZUALIZA" cover />
                </VAvatar>
                <div class="text-caption text-center">Vista previa</div>
              </div>
              <div v-else class="text-center pa-6 rounded border border-dashed d-flex flex-column align-center justify-center" style="min-height: 150px; width: 100%">
                <VIcon icon="ri-image-add-line" size="large" color="grey" />
                <span class="text-caption text-grey mt-2">No hay imagen seleccionada</span>
              </div>
            </VCol>
          </VRow>

          <!-- Alertas -->
          <VAlert type="warning" class="mt-5" v-if="warning" variant="tonal" closable>
            <template v-slot:prepend>
              <VIcon icon="ri-error-warning-line" />
            </template>
            <strong>{{ warning }}</strong>
          </VAlert>
          <VAlert type="error" class="mt-5" v-if="error_exists" variant="tonal" closable>
            <template v-slot:prepend>
              <VIcon icon="ri-error-warning-line" />
            </template>
            <strong>{{ error_exists }}</strong>
            <VExpansionPanels v-if="error_details" variant="accordion" class="mt-2">
              <VExpansionPanel title="Ver detalles del error">
                <VExpansionPanelText>
                  <pre class="error-details">{{ error_details }}</pre>
                </VExpansionPanelText>
              </VExpansionPanel>
            </VExpansionPanels>
          </VAlert>
          <VAlert type="success" class="mt-5" v-if="success" variant="tonal" closable>
            <template v-slot:prepend>
              <VIcon icon="ri-checkbox-circle-line" />
            </template>
            <strong>{{ success }}</strong>
          </VAlert>
        </VForm>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-5 d-flex justify-end">
        <VBtn variant="outlined" color="secondary" class="me-3" @click="emit('update:isDialogVisible', false)">
          <VIcon icon="ri-close-line" start class="me-1" />
          Cancelar
        </VBtn>
        <VBtn color="primary" @click="store()" :loading="loading">
          <VIcon icon="ri-save-line" start class="me-1" />
          Guardar Usuario
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.add-staff-dialog {
  .v-card-title {
    font-weight: 600;
  }
  .v-text-field, .v-select, .v-file-input {
    .v-field__prepend-inner {
      padding-inline-end: 8px;
      opacity: 0.7;
    }
  }
  .border-dashed {
    border-style: dashed !important;
    border-width: 2px !important;
    border-color: rgba(var(--v-theme-on-surface), 0.15) !important;
  }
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
}
</style>
