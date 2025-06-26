<template>
  <VDialog v-model="dialogVisible" max-width="97%" persistent>
      <VCard>
        <VCardTitle class="text-center pa-4">
          <VIcon icon="ri-user-add-line" color="primary" size="36" class="mb-2" />
          <h3 class="text-h5 mb-0">Cargar Usuarios</h3>
        </VCardTitle>

        <VCardText>
          <div class="d-flex justify-space-between align-center mb-4">
            <p class="mb-0">Copie y pegue los datos de los usuarios desde Excel en la siguiente tabla:</p>
            <VBtn
              icon
              variant="text"
              color="primary"
              class="help-button"
              @click="showHelpDialog = true"
            >
              <VIcon icon="ri-question-line" />
              <div class="blinking-dot"></div>
            </VBtn>
          </div>

          <!-- Tabla con encabezados fijos -->
          <VTable density="compact" class="excel-style-table">
            <thead>
            <tr>
              <th
                v-for="header in fixedHeaders"
                :key="header.key"
                :class="{ 'column-mandatory': header.required }"
                :style="{ width: header.width }"
              >
                {{ header.label }} {{ header.required ? '*' : '' }}
              </th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(row, rowIndex) in tableRows" :key="rowIndex">
              <td
                v-for="header in fixedHeaders"
                :key="`${rowIndex}-${header.key}`"
                :style="{ width: header.width }"
              >
                <VTextField
                  v-model="row[header.key]"
                  variant="plain"
                  density="compact"
                  hide-details
                  class="excel-input"
                  :placeholder="header.placeholder || ''"
                  @paste="handleCellPaste"
                />
              </td>
            </tr>
            </tbody>
          </VTable>

          <div class="d-flex justify-space-between align-center mt-4">
            <VBtn
              color="secondary"
              size="small"
              prepend-icon="ri-add-line"
              @click="addNewRow"
            >
              Añadir fila
            </VBtn>

            <p class="text-caption text-medium-emphasis">
              * Campos obligatorios
            </p>
          </div>

          <!-- Inputs reorganizados en dos filas -->
          <div class="mt-6">
            <VRow>
              <VCol cols="12" md="3">
                <VSelect
                  v-model="selectedAPB"
                  :items="apbs"
                  item-title="name"
                  item-value="id"
                  label="APB"
                  clearable
                  dense
                  :loading="loadingAPB"
                />
              </VCol>
              <VCol cols="12" md="3">
                <VSelect
                  v-model="selectedAgreement"
                  :items="agreements"
                  item-title="name"
                  item-value="id"
                  label="Convenio"
                  clearable
                  dense
                  :disabled="!selectedAPB"
                  :loading="loadingAgreement"
                />
              </VCol>
              <VCol cols="12" md="3">
                <VSelect
                  v-model="selectedSpecialty"
                  :items="specialties"
                  item-title="name"
                  item-value="id"
                  label="Especialidad"
                  clearable
                  dense
                  :loading="loadingSpecialty"
                />
              </VCol>
              <VCol cols="12" md="3">
                <VSelect
                  v-model="selectedDoctor"
                  :items="doctors"
                  item-title="name"
                  item-value="id"
                  label="Médico"
                  clearable
                  dense
                  :disabled="!selectedSpecialty"
                  :loading="loadingDoctor"
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="12" md="6">
                <VSelect
                  v-model="selectedCourse"
                  :items="courses"
                  item-title="name"
                  item-value="id"
                  label="Curso"
                  clearable
                  dense
                  :loading="loadingCourse"
                />
              </VCol>
            </VRow>
          </div>

          <!-- Alerta de éxito debajo de los inputs -->
          <VAlert 
            v-if="successAlert" 
            color="primary" 
            icon="ri-information-2-line" 
            variant="tonal"
            class="mb-0 mt-4"
          >
            Datos cargados correctamente
          </VAlert>
        </VCardText>

        <VCardActions class="justify-end pa-4">
          <VBtn color="error" variant="text" @click="cancelUpload">
            Cancelar
          </VBtn>
          <VBtn color="primary" @click="processUpload" :loading="isUploading" :disabled="!hasValidData">
            Cargar Datos
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Diálogo de ayuda -->
    <VDialog v-model="showHelpDialog" max-width="600px">
      <VCard>
        <VCardTitle class="d-flex align-center">
          <VIcon icon="ri-question-line" class="me-2" color="primary" />
          Ayuda - Carga de Usuarios
          <VSpacer />
          <VBtn icon variant="text" @click="showHelpDialog = false">
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <VExpansionPanels variant="inset">
            <VExpansionPanel>
              <VExpansionPanelTitle>
                <VIcon icon="ri-file-excel-line" class="me-2" color="success" />
                Filtrar desde Excel
              </VExpansionPanelTitle>
              <VExpansionPanelText>
                <p class="mb-2"><strong>Pasos para copiar datos desde Excel</strong></p>
                <p class="mb-3">Para asegurar una carga organizada y eficiente de la información, se recomienda seguir este procedimiento paso a paso antes de copiar los datos desde el archivo de Excel:</p>
                
                <p class="mb-2"><strong>1. Aplicar filtros en Excel</strong></p>
                <p class="mb-2">Antes de copiar los datos, organiza la información aplicando filtros de la siguiente manera:</p>
                
                <div class="ml-4 mb-2">
                  <p class="mb-1"><strong>a. Filtra por Sede</strong></p>
                  <p class="text-caption text-medium-emphasis mb-2">Esto te permite trabajar una sede a la vez y mantener el orden en la carga.</p>
                  
                  <p class="mb-1"><strong>b. Filtra por Entidad (APB)</strong></p>
                  <p class="text-caption text-medium-emphasis mb-2">Dentro de cada sede, filtra por cada Entidad o prestador. Esto agrupa a los usuarios según su entidad correspondiente.</p>
                  
                  <p class="mb-1"><strong>c. Filtra por Médico</strong></p>
                  <p class="text-caption text-medium-emphasis mb-2">Finalmente, dentro de cada Entidad, filtra por Médico. Así trabajarás con bloques de usuarios correspondientes a un solo profesional de salud a la vez.</p>
                </div>
                
                <div class="pa-3 rounded border-left-warning" style="background-color: #fff8e1;">
                  <p class="mb-0" style="color: #6d4c00; font-size: 0.98em;">
                    <strong>📝 Nota:</strong> una vez se cargue el bloque de usuarios de X médico, seguirá con el siguiente hasta completar la totalidad de médicos en la Entidad o prestador(APB) y, una vez hecho esto mismo con cada Entidad en la sede, se procede a repetir el mismo paso a paso con la siguiente sede.
                  </p>
                </div>
              </VExpansionPanelText>
            </VExpansionPanel>
            
            <VExpansionPanel>
              <VExpansionPanelTitle>
                <VIcon icon="ri-table-line" class="me-2" color="primary" />
                Manejo de la tabla
              </VExpansionPanelTitle>
              <VExpansionPanelText>
                <p class="mb-2"><strong>Formato de datos requerido:</strong></p>
                <p class="mb-2">Para registrar correctamente la información, los datos deben ser ingresados siguiendo el siguiente formato:</p>
                
                <div class="ml-4 mb-3 pa-3 bg-grey-lighten-5 rounded">
                  <p class="mb-1"><strong>Nombre:</strong> Guillermo Díaz Sarmiento</p>
                  <p class="mb-1"><strong>Tipo de documento:</strong> CC</p>
                  <p class="mb-1"><strong>Número de documento:</strong> 63554893</p>
                  <p class="mb-1"><strong>Correo:</strong> guillediaz@gmail.com</p>
                  <p class="mb-1"><strong>Teléfono:</strong> 3025896325</p>
                  <p class="mb-1"><strong>Fecha de nacimiento:</strong> 01/05/1989</p>
                  <p class="mb-1"><strong>Género:</strong> M</p>
                  <p class="mb-1"><strong>Fecha de inasistencia:</strong> 24/06/2025</p>
                  <p class="mb-1"><strong>Hora de inasistencia:</strong> 08:45</p>
                  <p class="mb-1"><strong>CUPS:</strong> 890276</p>
                  <p class="mb-1"><strong>Código sede:</strong> 001</p>
                  <p class="mb-1"><strong>Observación:</strong> Consulta Oftalmología</p>
                </div>
                
                <p class="mb-2"><strong>Asignación automática:</strong></p>
                <p class="mb-2">Los campos mencionados anteriormente, que se encuentran debajo de la tabla, se asignarán automáticamente a cada uno de los usuarios que hayan sido ingresados previamente.</p>
              </VExpansionPanelText>
            </VExpansionPanel>
            
            <VExpansionPanel>
              <VExpansionPanelTitle>
                <VIcon icon="ri-lightbulb-line" class="me-2" color="warning" />
                Recomendaciones
              </VExpansionPanelTitle>
              <VExpansionPanelText>
                <p class="mb-2"><strong>Validaciones y formatos específicos</strong></p>
                <p class="mb-3">Este componente, por diversas razones, no incluye correcciones automáticas, como validación de correo electrónico, ajuste de formato en fecha y hora, entre otros. Por lo tanto, es responsabilidad del usuario ingresar los datos correctamente.</p>
                
                <div class="ml-4 mb-3">
                  <p class="mb-2"><strong>Tipo de documento:</strong></p>
                  <p class="text-caption text-medium-emphasis mb-3">Acepta diferentes formas de escritura: cc, CC, C.C., pero únicamente en su forma abreviada (no se permiten palabras completas como "Cédula de Ciudadanía").</p>
                  
                  <p class="mb-2"><strong>Género:</strong></p>
                  <p class="text-caption text-medium-emphasis mb-3">Solo admite los siguientes valores: M, F y A.</p>
                  
                  <p class="mb-2"><strong>Hora:</strong></p>
                  <p class="text-caption text-medium-emphasis mb-3">Permite dos formatos válidos: 08:45 o 08:45 AM. Utilice el formato 24 horas. Ejemplo: 3:45 = 15:45.</p>
                  
                  <p class="mb-2"><strong>Fecha:</strong></p>
                  <p class="text-caption text-medium-emphasis mb-3">El campo Fecha solo acepta el formato: día/mes/año (por ejemplo: 24/06/2025).</p>
                </div>
                
                <div class="pa-3 rounded border-left-warning" style="background-color: #fff8e1;">
                  <p class="mb-0" style="color: #6d4c00; font-size: 0.98em;">
                    <strong>📝 Nota:</strong> Verifique cuidadosamente la información antes de realizar el envío de los datos. Al trabajar con carga en bloque, la detección precisa de errores es más limitada, por lo que es fundamental asegurar la integridad de la información desde el inicio.
                  </p>
                </div>
              </VExpansionPanelText>
            </VExpansionPanel>
          </VExpansionPanels>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn color="primary" @click="showHelpDialog = false">
            Entendido
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <VDialog v-model="showFailedModal" max-width="1300px">
      <VCard>
        <VCardTitle class="d-flex align-center">
          <VIcon icon="ri-error-warning-line" class="me-2" color="error" />
          Usuarios no cargados
          <VSpacer />
          <VBtn icon variant="text" @click="closeFailedModal">
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <p>Algunos usuarios no pudieron ser cargados. Revisa los datos y corrige los errores:</p>
          <VTable density="compact">
            <thead>
              <tr>
                <th v-for="header in fixedHeaders" :key="header.key">{{ header.label }}</th>
                <th>Motivo</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(user, idx) in failedUsers" :key="idx">
                <td v-for="header in fixedHeaders" :key="header.key">{{ user[header.key] }}</td>
                <td>{{ user.motivo || user.error || 'Error desconocido' }}</td>
              </tr>
            </tbody>
          </VTable>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn color="success" @click="downloadFailedUsers">
            Descargar Excel
          </VBtn>
          <VBtn color="primary" @click="closeFailedModal">
            Entendido
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { $api } from '@/utils/api'
import * as XLSX from 'xlsx'

const dialogVisible = ref(true)

const showHelpDialog = ref(false)

const fixedHeaders = [
  { key: 'name', label: 'Nombre', required: true, placeholder: 'Nombre completo', width: '18%' },
  { key: 'document_type', label: 'Tipo doc.', required: true, placeholder: 'CC, TI, etc.', width: '8%' },
  { key: 'document_number', label: 'Número', required: true, placeholder: 'Número de documento', width: '8%' },
  { key: 'email', label: 'Correo', required: true, placeholder: 'correo@ejemplo.com', width: '13%' },
  { key: 'phone', label: 'Teléfono', required: false, placeholder: 'Número telefónico', width: '10%' },
  { key: 'birth_date', label: 'Fec. Nacimiento', required: false, placeholder: 'DD/MM/AAAA', width: '10%' },
  { key: 'gender', label: 'Género', required: false, placeholder: 'M o F', width: '4%' },
  { key: 'date', label: 'Fecha', required: false, placeholder: 'DD/MM/AAAA', width: '10%' },
  { key: 'time', label: 'Hora', required: false, placeholder: 'HH:MM', width: '8%' },
  { key: 'cups', label: 'CUPS', required: false, placeholder: 'CUPS', width: '6%' },
  { key: 'sede', label: 'SEDE', required: false, placeholder: 'SEDE', width: '11%' },
  { key: 'observation', label: 'Observación', required: false, placeholder: 'Observación', width: '20%' }
];

// Filas de la tabla para cargar usuarios
const tableRows = ref([createEmptyRow()]);

// Crear una fila vacía
function createEmptyRow() {
  const row = {};
  fixedHeaders.forEach(header => {
    row[header.key] = '';
  });
  return row;
}

// Añadir una nueva fila a la tabla
const addNewRow = () => {
  tableRows.value.push(createEmptyRow());
};


// Variables para la carga de usuarios desde Excel
const pasteArea = ref(null);
const pastedData = ref([]);
const isUploading = ref(false);
const originalPlaceholder = "Haga clic aquí y pegue los datos (Ctrl+V)";

// Variables para los nuevos selects
const selectedAPB = ref(null)
const apbs = ref([])
const selectedAgreement = ref(null)
const agreements = ref([])
const selectedSpecialty = ref(null)
const specialties = ref([])
const selectedDoctor = ref(null)
const doctors = ref([])
const selectedCourse = ref(null)
const courses = ref([])

// Variables de carga para cada select
const loadingAPB = ref(false)
const loadingAgreement = ref(false)
const loadingSpecialty = ref(false)
const loadingDoctor = ref(false)
const loadingCourse = ref(false)

// Manejar el pegado en una celda específica
const handleCellPaste = (event) => {
  // Prevenir el comportamiento por defecto
  event.preventDefault();

  // Obtener el texto del portapapeles
  const clipboardData = event.clipboardData || window.clipboardData;
  const pastedText = clipboardData.getData('text');

  // Obtener la fila y columna del elemento que disparó el evento
  const targetElement = event.target;
  const rowElement = targetElement.closest('tr');
  const rowIndex = Array.from(rowElement.parentNode.children).indexOf(rowElement);
  
  // Obtener la columna del elemento
  const cellElement = targetElement.closest('td');
  const columnIndex = Array.from(cellElement.parentNode.children).indexOf(cellElement);
  const columnKey = fixedHeaders[columnIndex].key;

  // Si el texto contiene saltos de línea, significa que es una columna de datos
  if (pastedText.includes('\n')) {
    // Dividir los datos en filas
    const rows = pastedText.split('\n').filter(row => row.trim() !== '');

    // Actualizar la fila actual con el primer valor
    if (rows.length > 0) {
      tableRows.value[rowIndex][columnKey] = rows[0].trim();
    }

    // Añadir o actualizar filas adicionales con los valores restantes
    for (let i = 1; i < rows.length; i++) {
      // Si ya existe la fila, actualizar el valor en la columna correspondiente
      if (rowIndex + i < tableRows.value.length) {
        tableRows.value[rowIndex + i][columnKey] = rows[i].trim();
      }
      // Si no existe la fila, crear una nueva
      else {
        const newRow = createEmptyRow();
        newRow[columnKey] = rows[i].trim();
        tableRows.value.push(newRow);
      }
    }
  }
  // Si es un valor único, simplemente actualizar la celda
  else {
    tableRows.value[rowIndex][columnKey] = pastedText.trim();
  }
};

// Manejar el pegado de datos desde Excel (para toda la tabla)
const handlePaste = (event) => {
  event.preventDefault();

  // Obtener el texto del portapapeles
  const clipboardData = event.clipboardData || window.clipboardData;
  const pastedText = clipboardData.getData('text');

  // Procesar el texto (separado por tabulaciones o saltos de línea)
  const rows = pastedText.split('\n').filter(row => row.trim() !== '');

  // Crear nuevas filas basadas en los datos pegados
  const newRows = rows.map(row => {
    const rowData = createEmptyRow(); // Comenzar con una fila vacía

    // Detectar si los datos están separados por tabulaciones o comas
    const cells = row.includes('\t') ? row.split('\t') : row.split(',');

    // Asignar valores a las columnas correspondientes
    fixedHeaders.forEach((header, index) => {
      if (index < cells.length) {
        rowData[header.key] = cells[index].trim();
      }
    });

    return rowData;
  });

  // Actualizar las filas de la tabla
  if (newRows.length > 0) {
    tableRows.value = newRows;
  }
};

// Función para obtener las especialidades
async function fetchSpecialties() {
  loadingSpecialty.value = true
  try {
    const response = await $api('f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/specialties', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener especialidades:', response)
      }
    })
    if (response && response.data && Array.isArray(response.data)) {
      specialties.value = response.data
    } else if (response && Array.isArray(response)) {
      specialties.value = response
    } else {
      specialties.value = []
    }
  } catch (error) {
    specialties.value = []
    console.error('Error al obtener especialidades:', error)
  } finally {
    loadingSpecialty.value = false
  }
}

// Función para obtener los médicos según la especialidad seleccionada
async function fetchDoctorsBySpecialty(specialtyId) {
  loadingDoctor.value = true
  if (!specialtyId) {
    doctors.value = []
    loadingDoctor.value = false
    return
  }
  try {
    const response = await $api('e8F7g6-H5i4J3-K2l1M0-N9o8P7-Q6r5S4/get/medical/from-specialties', {
      method: 'GET',
      params: { specialty_id: specialtyId },
      onResponseError({ response }) {
        console.error('Error al obtener médicos:', response)
      }
    })
    console.log('Respuesta de médicos:', response)
    if (response && Array.isArray(response.doctors)) {
      doctors.value = response.doctors.map(doc => ({
        id: doc.id,
        name: `${doc.name} ${doc.lastname}`.trim()
      }))
    } else if (response && Array.isArray(response)) {
      doctors.value = response
    } else {
      doctors.value = []
    }
  } catch (error) {
    doctors.value = []
    console.error('Error al obtener médicos:', error)
  } finally {
    loadingDoctor.value = false
  }
}

// Función para obtener los cursos
async function fetchCourses() {
  loadingCourse.value = true
  try {
    const response = await $api('d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/table/courses', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener cursos:', response)
      }
    })
    console.log('Respuesta de cursos:', response)
    if (response && Array.isArray(response.courses)) {
      courses.value = response.courses.map(course => ({
        id: course.id,
        name: course.name
      }))
    } else if (response && Array.isArray(response)) {
      courses.value = response
    } else {
      courses.value = []
    }
  } catch (error) {
    courses.value = []
    console.error('Error al obtener cursos:', error)
  } finally {
    loadingCourse.value = false
  }
}

// Observar cambios en la APB seleccionada para cargar convenios
watch(selectedAPB, (newAPB) => {
  selectedAgreement.value = null
  fetchAgreementsByAPB(newAPB)
})

// Observar cambios en la especialidad seleccionada para cargar médicos
watch(selectedSpecialty, (newSpecialty) => {
  selectedDoctor.value = null
  fetchDoctorsBySpecialty(newSpecialty)
})

onMounted(() => {
  fetchAPBs();
  fetchSpecialties();
  fetchCourses();
});

// Validar si todos los campos obligatorios de la tabla están llenos
function validateTableRows() {
  // Eliminar filas completamente vacías
  const filteredRows = tableRows.value.filter(row => {
    // Considera vacía si todos los campos están vacíos
    return Object.values(row).some(val => val && String(val).trim() !== '')
  })

  // Verificar que cada fila tenga todos los campos obligatorios llenos
  const allValid = filteredRows.every(row => {
    return fixedHeaders.every(header => {
      if (header.required) {
        return row[header.key] && String(row[header.key]).trim() !== ''
      }
      return true
    })
  })

  return { allValid, filteredRows }
}

// Verificar si hay datos válidos para habilitar el botón
const hasValidData = computed(() => {
  const { allValid, filteredRows } = validateTableRows()
  return allValid && filteredRows.length > 0
})

// Función para procesar y enviar los datos
async function processUpload() {
  const { allValid, filteredRows } = validateTableRows()
  if (!allValid || filteredRows.length === 0) {
    // Aquí podrías mostrar una notificación de error
    return
  }

  isUploading.value = true
  try {
    // Preparar el payload
    const payload = {
      users: filteredRows,
      apb_id: selectedAPB.value,
      agreement_id: selectedAgreement.value,
      specialty_id: selectedSpecialty.value,
      doctor_id: selectedDoctor.value,
      course_id: selectedCourse.value
    }
    const response = await $api('c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/create/users/block', {
      method: 'POST',
      body: payload,
      onResponseError({ response }) {
        console.error('Error al cargar usuarios:', response)
      }
    })

    // Si hay fallidos, mostrar el modal de fallidos
    if (response && Array.isArray(response.fallidos) && response.fallidos.length > 0) {
      console.log('Usuarios fallidos:', response.fallidos)
      failedUsers.value = response.fallidos
      showFailedModal.value = true
      // No cierres el modal principal aún
      successAlert.value = false
      return
    }

    // Si no hay fallidos, mostrar alerta de éxito y cerrar modal
    successAlert.value = true
    setTimeout(() => {
      emit('uploaded')
      emit('close')
      dialogVisible.value = false
    }, 1200)
  } catch (error) {
    console.error('Error al cargar usuarios:', error)
  } finally {
    isUploading.value = false
  }
}

const emit = defineEmits(['close', 'uploaded'])
const successAlert = ref(false)

// Función para obtener los APB
async function fetchAPBs() {
  loadingAPB.value = true
  try {
    const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/apb', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener APB:', response)
      }
    })
    if (response && response.data && Array.isArray(response.data)) {
      apbs.value = response.data
    } else if (response && response.data) {
      apbs.value = [response.data]
    } else {
      apbs.value = []
    }
  } catch (error) {
    apbs.value = []
    console.error('Error al obtener APB:', error)
  } finally {
    loadingAPB.value = false
  }
}

// Función para obtener los convenios según la APB seleccionada
async function fetchAgreementsByAPB(apbId) {
  loadingAgreement.value = true
  if (!apbId) {
    agreements.value = []
    loadingAgreement.value = false
    return
  }
  try {
    const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/agreements/fromAPB', {
      method: 'GET',
      params: { apb_id: apbId },
      onResponseError({ response }) {
        console.error('Error al obtener convenios:', response)
      }
    })
    if (response && response.data && Array.isArray(response.data)) {
      agreements.value = response.data
    } else if (response && Array.isArray(response)) {
      agreements.value = response
    } else {
      agreements.value = []
    }
  } catch (error) {
    agreements.value = []
    console.error('Error al obtener convenios:', error)
  } finally {
    loadingAgreement.value = false
  }
}

function resetForm() {
  // Limpiar tabla
  tableRows.value = [createEmptyRow()];
  // Limpiar selects
  selectedAPB.value = null;
  selectedAgreement.value = null;
  selectedSpecialty.value = null;
  selectedDoctor.value = null;
  selectedCourse.value = null;
  // Limpiar listas
  apbs.value = [];
  agreements.value = [];
  specialties.value = [];
  doctors.value = [];
  courses.value = [];
  // Limpiar alertas y estados
  successAlert.value = false;
  isUploading.value = false;
}

function cancelUpload() {
  resetForm();
  emit('close');
  dialogVisible.value = false;
}

const showFailedModal = ref(false)
const failedUsers = ref([])

function closeFailedModal() {
  showFailedModal.value = false
  emit('uploaded')
  emit('close')
  dialogVisible.value = false
}

function downloadFailedUsers() {
  if (!failedUsers.value.length) return

  // Prepara los datos para exportar
  const headers = fixedHeaders.map(h => h.label)
  headers.push('Motivo')

  const data = failedUsers.value.map(user => {
    const row = fixedHeaders.map(h => user[h.key] || '')
    row.push(user.motivo || user.error || 'Error desconocido')
    return row
  })

  // Crea la hoja y el libro
  const ws = XLSX.utils.aoa_to_sheet([headers, ...data])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Usuarios Fallidos')

  // Descarga el archivo
  XLSX.writeFile(wb, 'usuarios_fallidos.xlsx')
}
</script>

<style scoped>
.excel-style-table {
  border-collapse: collapse;
  width: 100%;
}

.excel-style-table th {
  background-color: #f5f5f5;
  font-weight: bold;
  text-align: left;
  padding: 8px;
  border: 1px solid #ddd;
}

.excel-style-table td {
  padding: 4px;
  border: 1px solid #ddd;
}

.excel-style-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.excel-style-table tr:hover {
  background-color: #f1f1f1;
}

.excel-input {
  width: 100%;
}

.column-mandatory {
  background-color: #fff8e1;
}

.paste-area {
  min-height: 100px;
  border: 2px dashed #ccc;
  border-radius: 4px;
  color: #666;
  cursor: text;
  transition: all 0.3s;
}

.help-button {
  position: relative;
}

.blinking-dot {
  position: absolute;
  top: 5px;
  right: 6px;
  width: 7px;
  height: 7px;
  background-color: #ff4444;
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
  box-shadow: 0 0 0 0 rgba(255, 68, 68, 0.7);
}

@keyframes pulse {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(255, 68, 68, 0.7);
  }
  
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 6px rgba(255, 68, 68, 0);
  }
  
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(255, 68, 68, 0);
  }
}
</style>

