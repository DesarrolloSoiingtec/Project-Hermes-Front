<template>
  <div>
    <VCard title="Datos de la Empresa">
      <VCardText>
        <div class="form-container">
          <VForm @submit.prevent="saveCompany" ref="form">
            <!-- Información Básica -->
            <section class="form-section">
              <div class="section-header">
                <VIcon icon="ri-information-line" class="me-2" color="primary" />
                <h2 class="text-h6">Información Básica</h2>
              </div>
              <VDivider class="mb-4" />

              <VRow>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Nombre Comercial *"
                    v-model="company.name"
                    placeholder="Ej: Empresa XYZ"
                    variant="outlined"
                    density="comfortable"
                    :rules="[v => !!v || 'El nombre comercial es requerido']"
                    required
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Razón Social *"
                    v-model="company.legal_name"
                    placeholder="Ej: Sociedad Limitada XYZ"
                    variant="outlined"
                    density="comfortable"
                    :rules="[v => !!v || 'La razón social es requerida']"
                    required
                    :disabled="formDisabled"
                  />
                </VCol>

                <VCol cols="12" md="4">
                  <VTextField
                    label="NIT *"
                    v-model="company.nit"
                    placeholder="Ej: 123456789"
                    variant="outlined"
                    density="comfortable"
                    :rules="[v => !!v || 'El NIT es requerido']"
                    required
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="2">
                  <VTextField
                    label="Dígito"
                    v-model="company.verification_digit"
                    placeholder="0"
                    variant="outlined"
                    density="comfortable"
                    maxlength="1"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VSelect
                    label="Tipo de Empresa"
                    v-model="company.company_type"
                    :items="companyDocuments"
                    item-title="name"
                    item-value="code"
                    placeholder="Seleccione..."
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Representante Legal"
                    v-model="company.legal_representative"
                    placeholder="Ej: Juan Pérez"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Fecha de Constitución"
                    v-model="company.incorporation_date"
                    type="date"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <div class="economic-activities-inputs">
                    <div
                      v-for="(selection, index) in economicActivitiesSelections"
                      :key="index"
                      class="d-flex align-center mb-2"
                    >
                      <VSelect
                        :label="index === 0 ? 'Actividad Económica' : 'Código CIIU'"
                        v-model="economicActivitiesSelections[index]"
                        :items="index === 0 ? economicActivities : ciuuCodes"
                        item-title="name"
                        item-value="id"
                        placeholder="Seleccione..."
                        item-disabled="disabled"
                        variant="outlined"
                        density="comfortable"
                        class="flex-grow-1 me-2"
                        @update:model-value="value => onEconomicActivitySelected(index, value)"
                        :disabled="formDisabled"
                      />
                      <VBtn
                        v-if="economicActivitiesSelections.length > 1"
                        icon
                        variant="text"
                        color="primary"
                        @click="removeEconomicActivity(index)"
                        class="mt-3"
                        :disabled="formDisabled"
                      >
                        <VIcon icon="ri-delete-bin-line" />
                      </VBtn>
                    </div>
                  </div>
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Número de Registro (Cámara de Comercio)"
                    v-model="company.registration_number"
                    placeholder="Ej: 0000"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
              </VRow>
            </section>

            <!-- Dirección -->
            <section class="form-section">
              <div class="section-header">
                <VIcon icon="ri-map-pin-line" class="me-2" color="primary" />
                <h2 class="text-h6">Dirección</h2>
              </div>
              <VDivider class="mb-4" />

              <VRow>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Calle/Carrera"
                    v-model="company.street"
                    placeholder="Ej: Avenida Siempre Viva"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="3">
                  <VTextField
                    label="Número Exterior"
                    v-model="company.exterior_number"
                    placeholder="Ej: 123"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="3">
                  <VTextField
                    label="Número Interior"
                    v-model="company.interior_number"
                    placeholder="Ej: Apto 4B"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Barrio"
                    v-model="company.neighborhood"
                    placeholder="Ej: Centro"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="6">
                  <VTextField
                    label="Ciudad"
                    v-model="company.city"
                    placeholder="Ej: Bogotá"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="4">
                  <VTextField
                    label="Municipio"
                    v-model="company.municipality"
                    placeholder="Ej: Bogotá D.C."
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="4">
                  <VTextField
                    label="Departamento"
                    v-model="company.department"
                    placeholder="Ej: Cundinamarca"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="4">
                  <VTextField
                    label="Código Postal"
                    v-model="company.postal_code"
                    placeholder="Ej: 110111"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
              </VRow>
            </section>

            <!-- Información de Contacto -->
            <section class="form-section">
              <div class="section-header">
                <VIcon icon="ri-phone-line" class="me-2" color="primary" />
                <h2 class="text-h6">Información de Contacto</h2>
              </div>
              <VDivider class="mb-4" />

              <VRow>
                <!-- Prefijo para el teléfono de la empresa -->
                <VCol cols="12" md="3">
                  <VSelect
                    label="Prefijo Teléfono"
                    v-model="company.prefix_phone"
                    :items="globalPrefixes"
                    item-title="name"
                    item-value="id"
                    placeholder="Seleccione..."
                    variant="outlined"
                    density="comfortable"
                    return-object
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="3">
                  <VTextField
                    label="Teléfono"
                    v-model="company.phone"
                    type="tel"
                    placeholder="Ej: 3001234567"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="3">
                  <VTextField
                    label="Correo Electrónico"
                    v-model="company.email"
                    type="email"
                    placeholder="usuario@ejemplo.com"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="3">
                  <VTextField
                    label="Sitio Web"
                    v-model="company.website"
                    type="url"
                    placeholder="https://www.ejemplo.com"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
              </VRow>
            </section>

            <!-- Información de Contacto para Usuarios -->
            <section class="form-section">
              <div class="section-header">
                <VIcon icon="ri-user-line" class="me-2" color="primary" />
                <h2 class="text-h6">Información de Contacto para Usuarios</h2>
              </div>
              <VDivider class="mb-4" />

              <VRow>
                <VCol cols="12" md="4">
                  <VSelect
                    label="Prefijo Teléfono"
                    v-model="company.user_prefix_phone"
                    :items="globalPrefixes"
                    item-title="name"
                    item-value="id"
                    placeholder="Seleccione..."
                    variant="outlined"
                    density="comfortable"
                    return-object
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="4">
                  <VTextField
                    label="Teléfono"
                    v-model="company.user_contact_phone"
                    type="tel"
                    placeholder="Ej: 3007654321"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
                <VCol cols="12" md="4">
                  <VTextField
                    label="Correo Electrónico"
                    v-model="company.user_contact_email"
                    type="email"
                    placeholder="usuario@ejemplo.com"
                    variant="outlined"
                    density="comfortable"
                    :disabled="formDisabled"
                  />
                </VCol>
              </VRow>
            </section>

            <!-- Acciones -->
            <div class="form-actions">
              <VBtn variant="text" color="default" prepend-icon="ri-close-line" @click="resetForm">
                Cancelar
              </VBtn>
              <VBtn
                v-if="!isEditMode"
                color="primary"
                type="submit"
                :loading="isLoading"
                prepend-icon="ri-save-line"
              >
                Guardar
              </VBtn>
              <VBtn
                v-else
                color="primary"
                :loading="isLoading"
                :prepend-icon="isUpdating ? 'ri-save-line' : 'ri-edit-line'"
                @click.prevent="isUpdating ? updateCompany() : onEditCompany()"
              >
                {{ isUpdating ? 'Actualizar' : 'Editar' }}
              </VBtn>
            </div>
          </VForm>
        </div>
      </VCardText>
    </VCard>

    <!-- Loading indicator -->
    <AppLoadingIndicator ref="loadingIndicator" />
  </div>
</template>

<script setup>
// ===============================================================================================================================================>
// Importaciones necesairas para trabajar con el estado reactivo y gestionar el ciclo de vida del componente,
import { ref, reactive, onMounted } from 'vue';
// importación para realizar peticiones HTTP
import axios from 'axios';
// Importación para manejar el indicador de carga
import AppLoadingIndicator from '@/components/AppLoadingIndicator.vue';
// Importación del servicio de notificaciones
import useNotificationService from '@/services/notificationService';
// Inicializar el servicio de notificaciones
const { showSuccess, showError, showInfo, showWarning } = useNotificationService();
// ===============================================================================================================================================>

// Definir el permiso necesario para visualizar la página
definePage({
  meta: {
    permission: 'view_company'
  }
});

// ===============================================================================================================================================>

// Estado reactivo del formulario (utiliza reactive para que cada propiedad se actualice automáticamente)
const company = reactive({
  name: '',
  legal_name: '',
  nit: '',
  company_type: '',
  legal_representative: '',
  incorporation_date: '',
  economic_activities: [],
  street: '',
  exterior_number: '',
  interior_number: '',
  neighborhood: '',
  city: '',
  municipality: '',
  department: '',
  postal_code: '',
  phone: '',
  prefix_phone: null,
  email: '',
  website: '',
  user_contact_phone: '',
  user_prefix_phone: null,
  user_contact_email: '',
  registration_number: '',
  remarks: '',
  verification_digit: ''
});

// ===============================================================================================================================================>

// Definición de variables reactivas para almacenar los datos obtenidos de la API
const legalDocumentTypes = ref([]);
const economicActivities = ref([]);
const globalPrefixes = ref([]);
const companyDocuments = ref([]);

// Definición de variable booleana para controlar el estado de carga.
// Se activa mentras se realizan las peticiones a la API
const isLoading = ref(false);
// Se utiliza para almacenar una referencia al componente, que indica el estado de carga. 
const loadingIndicator = ref(null);
const form = ref(null);

// Variables para gestionar las actividades económicas (Arreglos)
const economicActivitiesSelections = ref([null]);
const ciuuCodes = ref([]);

// Número máximo de selecciones de actividades económicas permitidas (+ códigos ciiu)
const MAX_SELECTIONS = 4;

// Datos no disponibles, no llegó nada de la api o falló la entrega de los mismos.
const fallbackDataNotAvailable = [{ name: 'DATA NOT AVAILABLE', id: 0, disabled: true }];

// Variable para controlar si hay datos de empresa cargados
const isEditMode = ref(false);

// Variable para controlar si los inputs están deshabilitados
const formDisabled = ref(false);

// Variable para controlar si el formulario está en modo actualización
const isUpdating = ref(false);

// ===============================================================================================================================================>

/**
 * Mapea un elemento de código CIIU a un formato estandarizado
 * @param {Object|string} item - Elemento a mapear
 * @param {number} idx - Índice del elemento en el array original
 * @returns {Object} Objeto formateado con propiedades estandarizadas
 */
const mapCiiuCode = (item, idx) => {
  if (item && typeof item === 'object') {
    // Caso 1: El objeto tiene propiedades 'class' y 'description'
    if (item.class && item.description) {
      return {
        // Asigna un identificador único basado en su posición en el array, suma 1 al indice para que comience en 1 en lugar de 0
        id: idx + 1,
        // El formato resultante es "CÓDIGO - DESCRIPCIÓN" (por ejemplo: "4711 - COMERCIO AL POR MENOR EN ESTABLECIMIENTOS NO ESPECIALIZADOS").
        name: `${item.class} - ${item.description}`.toUpperCase(),
        // Almacena solo el código numérico Ciii, por ejemplo, "4711" para el caso anterior.
        code: item.class,
        // Almacena la descripción completa de la actividad económica.
        description: item.description,
        // Establece el valor que se enviará al backend cuando se seleccione este elemento.
        value: idx + 1
      };
    }
    // Caso 2: El objeto tiene una propiedad 'ciiu' que contiene tanto el código como la descripción
    else if (item.ciiu) {
      const parts = item.ciiu.split(' - '); // Divide la cadena en código y descripción
      return {
        id: idx + 1,
        name: item.ciiu.toUpperCase(),
        code: parts[0], // Primera parte es el código
        description: parts[1] || '', // Segunda parte es la descripción (o cadena vacía si no existe)
        value: idx + 1
      };
    }
  }
  // Caso 3: Para cualquier otro formato, convierte el item a string y lo usa como nombre
  const itemStr = typeof item === 'object' ? JSON.stringify(item) : String(item);
  return {
    id: idx + 1,
    name: itemStr.toUpperCase(),
    value: idx + 1
  };
};


// Al seleccionar una actividad se actualiza el input correspondiente y se agrega uno nuevo si es necesario
const onEconomicActivitySelected = async (index, value) => {
  // Actualiza el valor seleccionado en la posición correspondiente del array
  economicActivitiesSelections.value[index] = value;
  // Si se selecciona un valor y el índice es 0 (Actividad económica), 
  // se activa la carga de los códigos CIIU relacionados
  if (value && index === 0) {
    try {
      // Activa el indicador de carga para mostrar al usuario que hay una operación en curso
      isLoading.value = true;
      // Realiza la petición a la API para obtener los códigos CIIU relacionados con la actividad seleccionada
      const response = await $api(
        `/a1B2c3-D4e5F6-G7h8I9-J0k1L2-M3n4O5/economic/activity/ciuu/codes?activity_id=${value}`,
        {
          method: 'GET',
          onResponseError({ response }) {
            showError('Error al obtener códigos CIIU', response);
          }
        }
      );
      // Si la respuesta es un array, procesa cada elemento para formatear los códigos CIIU
      if (response && Array.isArray(response)) {
        // Utiliza la función mapCiiuCode para formatear cada elemento del array de respuesta
        ciuuCodes.value = response.map(mapCiiuCode);
      } else {
        // Si la respuesta no es un array, muestra una advertencia y establece un valor predeterminado
        showWarning('Formato inesperado en códigos CIIU');
        ciuuCodes.value = [{ id: 1, name: 'CÓDIGO CIIU NO DISPONIBLE', value: 1 }];
      }
    } catch (error) {
      // En caso de error en la petición, muestra el error y establece un valor predeterminado
      showError('Error al obtener códigos CIIU', error);
      ciuuCodes.value = [{ id: 1, name: 'ERROR AL CARGAR CÓDIGOS CIIU', value: 1 }];
    } finally {
      // Desactiva el indicador de carga independientemente del resultado
      isLoading.value = false;
    }
  }
  // Funcionalidad para agregar automáticamente un nuevo selector:
  // Si el usuario ha seleccionado un valor en el último selector disponible,
  // agrega un nuevo selector vacío (hasta un máximo de MAX_SELECTIONS selectores)
  if (index === economicActivitiesSelections.value.length - 1 && value) {
    if (economicActivitiesSelections.value.length < MAX_SELECTIONS) {
      economicActivitiesSelections.value.push(null);
    }
  }
};

const selectedCodes = economicActivitiesSelections.value
  .filter(selection => selection !== null)
  .map(selectionId => {
    const foundItem = ciuuCodes.value.find(item => item.id === selectionId);
    return foundItem ? foundItem.code : null;
  })
  .filter(code => code !== null);

console.log('Códigos seleccionados:', selectedCodes);
// Enviar 'selectedCodes' al backend




// Elimina una selección de actividad económica
const removeEconomicActivity = (index) => {
  // Verificación para asegurarse de que el índice esté dentro del rango válido del array de selecciones de actividades económicas
  // Si el índice es menor que 0 o mayor o igual al número de selecciones actuales, muestra una advertencia y termina la función
  if (index < 0 || index >= economicActivitiesSelections.value.length) {
    showWarning('Índice fuera de rango para eliminar la actividad económica');
    return;
  }
  if (economicActivitiesSelections.value.length > 1) {
    economicActivitiesSelections.value.splice(index, 1);
  } else {
    economicActivitiesSelections.value[0] = null;
  }
};  

// Función para obtener los datos de la empresa
const fetchCompanyData = async () => {
  isLoading.value = true;
  try {
    const response = await $api('/a1B2c3-D4e5F6-G7h8I9-J0k1L2-M3n4O5/get/company', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener datos de la empresa:', response);
      }
    });
    
    console.log('Respuesta de empresa:', response);
    
    let data = response && response.data ? response.data : response;
    // Si la respuesta es un array y tiene al menos un elemento, usamos el primero
    if (Array.isArray(data) && data.length > 0) {
      data = data[0];
    }
    if (data && typeof data === 'object' && Object.keys(data).length > 0) {
      // Mapeo de campos especiales
      // company_type puede venir como objeto o string, buscamos el objeto correspondiente en companyDocuments
      let companyTypeObj = null;
      if (typeof data.company_type === 'object' && data.company_type.id) {
        companyTypeObj = companyDocuments.value.find(doc => doc.id === data.company_type.id) || data.company_type;
      } else if (data.company_type_name) {
        companyTypeObj = companyDocuments.value.find(doc => doc.name === data.company_type_name.toUpperCase());
      }
      // Prefijos telefónicos
      let prefixPhoneObj = globalPrefixes.value.find(p => p.code === data.prefix_phone) || null;
      let userPrefixPhoneObj = globalPrefixes.value.find(p => p.code === data.user_prefix_phone) || null;
      // Asignar los valores al objeto reactivo company
      Object.assign(company, {
        name: data.name || '',
        legal_name: data.legal_name || '',
        nit: data.nit || data.id_number || '',
        company_type: companyTypeObj || data.company_type || '',
        legal_representative: data.legal_representative || '',
        incorporation_date: data.incorporation_date || '',
        economic_activities: data.economic_activities || [],
        street: data.street || '',
        exterior_number: data.exterior_number || '',
        interior_number: data.interior_number || '',
        neighborhood: data.neighborhood || '',
        city: data.city || '',
        municipality: data.municipality || '',
        department: data.department || '',
        postal_code: data.postal_code || '',
        phone: data.phone || '',
        prefix_phone: prefixPhoneObj,
        email: data.email || '',
        website: data.website || '',
        user_contact_phone: data.user_contact_phone || '',
        user_prefix_phone: userPrefixPhoneObj,
        user_contact_email: data.user_contact_email || '',
        registration_number: data.registration_number || '',
        remarks: data.remarks || '',
        verification_digit: data.verification_digit || ''
      });
      isEditMode.value = true;
      formDisabled.value = true;
    } else {
      isEditMode.value = false;
      formDisabled.value = false;
    }
  } catch (error) {
    console.error('Error al obtener datos de la empresa:', error);
    isEditMode.value = false;
    formDisabled.value = false;
  } finally {
    isLoading.value = false;
  }
};

// Cargar datos cuando se monta el componente
onMounted(() => {
  fetchCompanyData();
});

// Carga los catálogos (documentos legales y prefijos)
const loadInitialData = async () => {
  try {
    // Activar el estado de carga e indicador visual
    isLoading.value = true;
    loadingIndicator.value?.fallbackHandle();

    // Ejecutar todas las peticiones independientes en paralelo
    await Promise.all([
      fetchCompanyData(),
      fetchCatalogs(),
      fetchCompanyDocuments(),
      fetchEconomicActivities(),
      fetchPrefix()
    ]);

    // Resolver el indicador de carga
    loadingIndicator.value?.resolveHandle();
  } catch (error) {
    showError('Error al cargar datos iniciales', error);
  } finally {
    isLoading.value = false;
  }
};

// Carga los catálogos (documentos legales y prefijos)
const fetchCatalogs = async () => {
  try {
    loadingIndicator.value?.fallbackHandle();
    const [typesResponse, prefixesResponse] = await Promise.all([
      axios.get('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents/company'),
      axios.get('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/country/codes')
    ]);
    // Verificar si typesResponse.data existe y es un array
    if (typesResponse.data && Array.isArray(typesResponse.data)) {
      // Mapear los tipos de documentos legales y convertirlos a mayúsculas
      legalDocumentTypes.value = typesResponse.data.map(type => ({
        ...type,
        // validar que cada elemento tenga la propiedad name antes de aplicar .toUpperCase() 
        // para evitar errores en caso de datos incompletos
        name: type.name ? type.name.toUpperCase() : ''
      }));
    }
    // Los prefijos globales se procesan en fetchPrefix(), por lo que no es necesario hacerlo aquí
  } catch (error) {
    showError('Error al cargar catálogos', error);
  } finally {
    loadingIndicator.value?.resolveHandle();
  }
};

// Obtiene las actividades económicas
const fetchEconomicActivities = async () => {
  try {
    // Importar las actividades económicas desde la API
    const response = await $api('/a1B2c3-D4e5F6-G7h8I9-J0k1L2-M3n4O5/economic/activity', {
      method: 'GET',
      onResponseError({ response }) {
        showError('Error al importar las actividades económicas', response);
      }
    });
    // Verificar si la respuesta es un array y procesarla
    if (response && Array.isArray(response)) {
      economicActivities.value = response.map(activity => ({
        ...activity,
        name: (activity.activity_name || activity.name).toUpperCase()
      }));
    } else {
      // Fallback: opción no seleccionable, mostrar advertencia
      showWarning('Formato inesperado en actividades económicas');
      economicActivities.value = fallbackDataNotAvailable;
    }
  } catch (error) {
    // Fallback: opción no seleccionable, mostrar advertencia
    showError('Error al obtener actividades económicas', error);
    economicActivities.value = fallbackDataNotAvailable;
  }
};

// Obtiene los documentos de la empresa
const fetchCompanyDocuments = async () => {
  try {
    // Importar los datos de documentos desde la API
    const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents/company', {
      method: 'GET',
      onResponseError({ response }) {
        showError('Error al importar los datos de documentos', response);
      }
    });
    // Verificar si la respuesta es un array y mapear los datos
    if (response && Array.isArray(response)) {
      companyDocuments.value = response.map(doc => ({
        ...doc,
        name: doc.name.toUpperCase()
      }));
    } else {
      // Fallback: opción no seleccionable, mostrar advertencia
      showWarning('Formato inesperado en documentos de empresa');
      companyDocuments.value = fallbackDataNotAvailable;
    }
  } catch (error) {
    // Fallback: opción no seleccionable, mostrar advertencia
    showError('Error al obtener documentos de empresa', error);
    companyDocuments.value = fallbackDataNotAvailable;
  }
};


// Función auxiliar para parsear cada item de país
const parseCountryItem = (item, idx) => {
  if (typeof item === 'string') {
    if (item.includes('NAME')) {
      try {
        const cleanedStr = item.replace(/'/g, '"');
        item = JSON.parse(cleanedStr);
      } catch (error) {
        throw new Error(`Error al parsear string: ${error.message}`);
      }
    } else {
      return { id: idx + 1, name: item, value: idx + 1 };
    }
  }
  const countryData = item['App\\Models\\Other\\Country'] || item;
  const prefix = countryData.prefix || countryData.PREFIX;
  const name = countryData.name || countryData.NAME;
  if (prefix && name) {
    return {
      id: idx + 1,
      name: `${prefix} - ${name}`,
      code: prefix,
      countryName: name,
      value: idx + 1
    };
  }
  return { id: idx + 1, name: JSON.stringify(countryData), value: idx + 1 };
};

const fetchPrefix = async () => {
  try {
    // Obtener los prefijos de países desde la API
    const response = await $api('/b7C8d9-E0f1G2-H3i4J5-K6l7M8-N9o0P1/country/codes', {
      method: 'GET',
      onResponseError({ response }) {
        showError('Error al importar los prefijos de países', response);
      }
    });

    if (response && Array.isArray(response)) {
      // Mapear cada item usando la función auxiliar y manejar errores individuales
      let prefixes = response.map((item, idx) => {
        try {
          return parseCountryItem(item, idx);
        } catch (error) {
          showError('Error procesando país', error);
          return { id: idx + 1, name: `ERROR: ${typeof item === 'string' ? item.substring(0, 20) : 'FORMATO DESCONOCIDO'}`, value: idx + 1 };
        }
      });

      // Filtrar para que solo quede el primer país por cada prefijo
      const seen = new Set();
      const filteredPrefixes = [];
      prefixes.forEach(item => {
        if (item && item.code && !seen.has(item.code)) {
          seen.add(item.code);
          filteredPrefixes.push(item);
        }
      });

      // Ordenar por el valor numérico del indicativo (ignorando el '+')
      filteredPrefixes.sort((a, b) => {
        const numA = parseInt((a.code || '').replace(/[^\d]/g, ''));
        const numB = parseInt((b.code || '').replace(/[^\d]/g, ''));
        return numA - numB;
      });

      globalPrefixes.value = filteredPrefixes;

      console.log('Prefijos de países cargados:', globalPrefixes.value);
    } else {
      showWarning('Formato inesperado en prefijos de países');
      globalPrefixes.value = fallbackDataNotAvailable;
    }
  } catch (error) {
    showError('Error al obtener prefijos de países', error);
    globalPrefixes.value = fallbackDataNotAvailable;
  }
};



// Función para guardar los datos de la empresa
const saveCompany = async () => {
  try {
    // Validar el formulario (ya no validamos los códigos seleccionados)
    const { valid } = await form.value.validate();
    if (!valid) {
      showWarning('Por favor, complete todos los campos requeridos.');
      return;
    }

    // Activar indicador de carga
    isLoading.value = true;

    // Extraer los códigos CIIU correctamente
    const ciiuCodes = economicActivitiesSelections.value
      .filter(selection => selection !== null)
      .map(selectionId => {
        const foundItem = ciuuCodes.value.find(item => item.id === selectionId);
        return foundItem ? foundItem.code : selectionId; // Si no se encuentra, envía el valor seleccionado tal cual
      })
      .filter(code => code !== null);

    // Preparar los datos para enviar
    const companyData = {
      ...JSON.parse(JSON.stringify(company)),
      economic_activities: ciiuCodes, // Enviamos los códigos en lugar de los IDs
      prefix_phone: company.prefix_phone?.code || '',
      user_prefix_phone: company.user_prefix_phone?.code || '',
      company_type: typeof company.company_type === 'object' ? company.company_type.code : company.company_type
    };

    console.log('Payload que se envía:', companyData);

    // Realizar la petición POST a la API
    const response = await $api('/a1B2c3-D4e5F6-G7h8I9-J0k1L2-M3n4O5/create/company', {
      method: 'POST',
      body: companyData
    });

    // Mostrar mensaje de éxito 
    showSuccess('Empresa guardada correctamente');
  } catch (err) {
    console.error('Error al guardar la empresa:', err);
    showError('Error al guardar la empresa: ' + (err.message || 'Error desconocido'));
  } finally {
    isLoading.value = false;
  }
};

const resetForm = () => {
  if (confirm('¿Está seguro que desea cancelar? Se perderán los cambios no guardados.')) {
    loadInitialData();
  }
};

// ===============================================================================================================================================>

onMounted(() => {
  loadInitialData();
});

// ===============================================================================================================================================>

// Función placeholder para editar (puedes implementar la lógica real luego)
const onEditCompany = () => {
  formDisabled.value = false;
  isUpdating.value = true;
  showInfo('Ahora puedes editar los datos de la empresa.');
};

const updateCompany = async () => {
  try {
    const { valid } = await form.value.validate();
    if (!valid) {
      showWarning('Por favor, complete todos los campos requeridos.');
      return;
    }
    isLoading.value = true;
    // Extraer los códigos CIIU correctamente
    const ciiuCodes = economicActivitiesSelections.value
      .filter(selection => selection !== null)
      .map(selectionId => {
        const foundItem = ciuuCodes.value.find(item => item.id === selectionId);
        return foundItem ? foundItem.code : selectionId;
      })
      .filter(code => code !== null);
    // Preparar los datos para enviar
    const companyData = {
      ...JSON.parse(JSON.stringify(company)),
      economic_activities: ciiuCodes,
      prefix_phone: company.prefix_phone?.code || '',
      user_prefix_phone: company.user_prefix_phone?.code || '',
      company_type: typeof company.company_type === 'object' ? company.company_type.code : company.company_type
    };
    // Realizar la petición POST a la API para actualizar
    const response = await $api('/a1B2c3-D4e5F6-G7h8I9-J0k1L2-M3n4O5/update/company', {
      method: 'POST',
      body: companyData
    });
    showSuccess('Empresa actualizada correctamente');
    formDisabled.value = true;
    isUpdating.value = false;
  } catch (err) {
    console.error('Error al actualizar la empresa:', err);
    showError('Error al actualizar la empresa: ' + (err.message || 'Error desconocido'));
  } finally {
    isLoading.value = false;
  }
};

</script>

<style scoped lang="scss">
.company-form-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-title {
  color: #666cff;
  text-align: center;
  margin-bottom: 30px;
}

.form-container {
  background-color: rgb(var(--v-theme-surface));
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(var(--v-shadow-key-umbra-opacity));
  padding: 30px;
}

.form-section {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(var(--v-border-opacity), 0.12);
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.section-header h2 {
  font-weight: 600;
  margin: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  margin-top: 30px;
}

.flag-container {
  width: 24px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 2px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.country-flag {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
