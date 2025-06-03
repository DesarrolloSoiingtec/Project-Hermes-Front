<template>
    <div>
        <VCard title="Gestión de convenios">
            <VCardText class="d-flex flex-wrap gap-4">
                <div class="d-flex align-center justify-space-between" style="width: 100%">
                    <div>
                        <!-- 👉 Search  -->
                        <VTextField v-model="searchQuery" placeholder="Buscar concepto de servicio"
                            style="inline-size: 300px;" density="compact" clearable prepend-inner-icon="ri-search-line"
                            @update:model-value="filterData" />
                    </div>
                    <div>
                        <VBtn color="primary" prepend-icon="ri-add-line" @click="isAddServiceDialogVisible = true" v-if="canCreateApb">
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

                <!-- Indicador de carga -->
                <VProgressLinear v-if="isLoading" indeterminate color="primary" />

                <VDataTable :headers="headers" :items="filteredData" :items-per-page="5" class="text-no-wrap"
                    :expanded="expandedItem" single-expand expand-on-click @update:expanded="handleExpand">
                    <!-- Expanded Row Data -->
                    <template #expanded-row="slotProps">
                        <tr class="v-data-table__tr">
                            <td :colspan="headers.length">
                                <div class="pa-4">
                                    <div class="d-flex flex-wrap gap-2">
                                        <!-- Primera columna -->
                                        <div class="flex-grow-1">
                                            <p class="font-weight-medium mb-1">Correo electrónico:</p>
                                            <p>{{ slotProps.item.address }}</p>

                                            <p class="font-weight-medium mb-1 mt-3">Correo de facturación:</p>
                                            <p>{{ slotProps.item.billing_email }}</p>
                                        </div>

                                        <!-- Segunda columna -->
                                        <div class="flex-grow-1">
                                            <p class="font-weight-medium mb-1">Sitio web:</p>
                                            <p>{{ slotProps.item.website || 'No disponible' }}</p>

                                            <p class="font-weight-medium mb-1 mt-3">Gerente:</p>
                                            <p>{{ slotProps.item.manager_name || 'No especificado' }}</p>
                                        </div>

                                        <!-- Tercera columna -->
                                        <div class="flex-grow-1">
                                            <p class="font-weight-medium mb-1">Fecha de creación:</p>
                                            <p>{{ new Date(slotProps.item.created_at).toLocaleDateString() }}</p>

                                            <p class="font-weight-medium mb-1 mt-3">Última actualización:</p>
                                            <p>{{ new Date(slotProps.item.updated_at).toLocaleDateString() }}</p>
                                        </div>
                                    </div>

                                    <!-- Sección de acuerdos -->
                                    <div v-if="canViewContratos && slotProps.item.agreements && slotProps.item.agreements.length > 0" class="mt-4">
                                        <p class="font-weight-medium mb-2">Convenios:</p>
                                        <div class="d-flex flex-wrap gap-2">
                                            <VChip
                                                v-for="agreement in slotProps.item.agreements"
                                                :key="agreement.id"
                                                color="primary"
                                                variant="outlined"
                                                class="ma-1"
                                                @click="viewAgreementDetails(agreement)"
                                            >
                                                {{ agreement.name }} - {{ agreement.number }}
                                            </VChip>
                                        </div>
                                    </div>
                                    <div v-else-if="canViewContratos" class="mt-4">
                                        <p class="font-weight-medium mb-2">Acuerdos:</p>
                                        <VChip color="warning" variant="outlined" class="ma-1">
                                            No hay convenios registrados
                                        </VChip>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    </template>

                    <!-- Reemplazar la columna fullName por name -->
                    <template #item.name="{ item }">
                        <div class="d-flex align-center">
                            <VAvatar size="32" color="primary" class="v-avatar-light-bg primary--text" variant="tonal">
                                <span class="text-sm">{{ avatarText(item.name) }}</span>
                            </VAvatar>
                            <div class="d-flex flex-column ms-3">
                                <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.name
                                }}</span>
                                <small>{{ getTipoEmpresa(item.company_type_id) }}</small>
                            </div>
                        </div>
                    </template>

                    <!-- Mostrar estado como chip -->
                    <template #item.is_active="{ item }">
                        <VChip :color="item.is_active ? 'success' : 'error'" class="font-weight-medium" size="small">
                            {{ item.is_active ? 'Activo' : 'Inactivo' }}
                        </VChip>
                    </template>

                    <!-- Mostrar NIT con dígito de verificación -->
                    <template #item.number="{ item }">
                        {{ item.number }}-{{ item.verification_digit }}
                    </template>

                    <!-- Columna de acciones -->
                    <template #item.actions="{ item }">
                        <div class="d-flex gap-2">
                            <VBtn icon size="small" color="info" variant="text" @click="viewDetails(item)" v-if="canViewApb && canCreateContratos">
                                <VIcon size="20" icon="ri-article-line" />
                            </VBtn>
                            <VBtn icon size="small" color="primary" variant="text" @click="editItem(item)" v-if="canEditApb">
                                <VIcon size="20" icon="ri-edit-line" />
                            </VBtn>
                            <VBtn icon size="small" color="error" variant="text" @click="confirmDeleteItem(item)" v-if="canDeleteApb">
                                <VIcon size="20" icon="ri-delete-bin-line" />
                            </VBtn>
                        </div>
                    </template>

                    <template #item.status="{ item }">
                        <VChip :color="resolveStatusVariant(item.status).color" class="font-weight-medium" size="small">
                            {{ resolveStatusVariant(item.status).text }}
                        </VChip>
                    </template>
                </VDataTable>
            </VCardText>
        </VCard>

        <!-- Diálogo para añadir nuevo concepto de servicio -->
        <AddAPBDialog 
            v-model:isDialogVisible="isAddServiceDialogVisible" 
            :edit-data="currentItem"
            @refresh="fetchData"
            @update:isDialogVisible="handleDialogVisibility" 
        />
        
        <!-- Diálogo para acuerdos -->
        <AddAgreementDialog v-model:isDialogVisible="isAgreementDialogVisible" :apb="currentItem" @refresh="fetchData" />

        <!-- Diálogo para ver detalles de un convenio -->
        <VDialog v-model="isAgreementDetailsDialogVisible" max-width="700px" persistent>
            <VCard elevation="0" class="rounded-lg">
                <!-- Header -->
                <VCardTitle class="pa-6 pb-4">
                    <div class="d-flex justify-space-between align-center">
                        <div class="d-flex align-center">
                            <VAvatar color="primary" class="me-3" size="42">
                                <VIcon icon="ri-file-text-line" size="24" />
                            </VAvatar>
                            <div>
                                <h2 class="text-h5 font-weight-medium">{{ currentAgreement.name }}</h2>
                                <span class="text-body-2 text-grey-darken-1">
                                    Convenio #{{ currentAgreement.number }}
                                </span>
                            </div>
                        </div>
                        <VBtn 
                            icon 
                            variant="text" 
                            size="small"
                            class="text-grey-darken-1"
                            @click="isAgreementDetailsDialogVisible = false"
                        >
                            <VIcon size="20">ri-close-line</VIcon>
                        </VBtn>
                    </div>
                </VCardTitle>
                
                <VDivider class="mx-6" />
                
                <!-- Content -->
                <VCardText v-if="currentAgreement" class="pa-6">
                    <VRow class="mb-0">
                        <!-- Información básica -->
                        <VCol cols="12" class="pb-4">
                            <h3 class="c-primary text-subtitle-1 font-weight-medium mb-3 text-grey-darken-2">Información General</h3>
                            <VRow>
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">TIPO DE CONVENIO</label>
                                        <p class="text-body-1 mb-0 font-weight-medium">{{ getTipoConvenio(currentAgreement.type) }}</p>
                                    </div>
                                </VCol>
                                
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">CÓDIGO REPS</label>
                                        <p class="text-body-1 mb-0">{{ currentAgreement.reps_code || 'No especificado' }}</p>
                                    </div>
                                </VCol>
                                
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">MODALIDAD DE CONTRATACIÓN</label>
                                        <p class="text-body-1 mb-0">{{ getModalidadContratacion(currentAgreement.contracting_modality) }}</p>
                                    </div>
                                </VCol>
                                
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">NIVEL DE COMPLEJIDAD</label>
                                        <p class="text-body-1 mb-0">{{ getNivelComplejidad(currentAgreement.complexity_level) }}</p>
                                    </div>
                                </VCol>
                            </VRow>
                        </VCol>
                        
                        <!-- Servicios -->
                        <VCol cols="12" class="py-4">
                            <VDivider class="mb-4" />
                            <h3 class="c-primary text-subtitle-1 font-weight-medium mb-3 text-grey-darken-2">Servicios Contratados</h3>
                            <div v-if="currentAgreement.serviciosNombres?.length">
                                <div class="d-flex flex-wrap gap-2">
                                    <span
                                        v-for="servicio in currentAgreement.serviciosNombres"
                                        :key="servicio"
                                        class="text-body-2 px-3 py-1 bg-grey-lighten-4 rounded text-grey-darken-2"
                                    >
                                        {{ servicio }}
                                    </span>
                                </div>
                            </div>
                            <p v-else class="text-body-2 text-grey-darken-1 mb-0">
                                No hay servicios contratados
                            </p>
                        </VCol>
                        
                        <!-- Fechas y valores -->
                        <VCol cols="12" class="py-4">
                            <VDivider class="mb-4" />
                            <h3 class="c-primary text-subtitle-1 font-weight-medium mb-3 text-grey-darken-2">Detalles del Contrato</h3>
                            <VRow>
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">FECHA DE INICIO</label>
                                        <p class="text-body-1 mb-0 d-flex align-center">
                                            <VIcon icon="ri-calendar-line" size="16" class="me-2 text-grey-darken-1" />
                                            {{ formatDate(currentAgreement.start_date) }}
                                        </p>
                                    </div>
                                </VCol>
                                
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">FECHA DE FIN</label>
                                        <p class="text-body-1 mb-0 d-flex align-center">
                                            <VIcon icon="ri-calendar-line" size="16" class="me-2 text-grey-darken-1" />
                                            {{ formatDate(currentAgreement.end_date) }}
                                        </p>
                                    </div>
                                </VCol>
                                
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">VALOR DEL CONVENIO</label>
                                        <p class="text-h6 d-flex align-center">
                                            {{ formatCurrency(currentAgreement.value_agreement) }}
                                        </p>
                                    </div>
                                </VCol>
                                
                                <VCol cols="12" md="6">
                                    <div class="mb-4">
                                        <label class="text-caption font-weight-medium text-grey-darken-1 mb-1 d-block">PERIODICIDAD DE FACTURACIÓN</label>
                                        <p class="text-body-1 mb-0">{{ getPeriodicidad(currentAgreement.billing_periodicity) }}</p>
                                    </div>
                                </VCol>
                            </VRow>
                        </VCol>
                        
                        <!-- Descripción -->
                        <VCol cols="12" class="pt-4">
                            <VDivider class="mb-4" />
                            <div>
                                <label class="c-primary text-caption font-weight-medium text-grey-darken-1 mb-2 d-block">Objeto del contrato</label>
                                <div class="pa-4 bg-grey-lighten-5 rounded border">
                                    <p class="text-body-1 mb-0 text-grey-darken-2 line-height-1-6">
                                        {{ currentAgreement.description || 'Sin descripción' }}
                                    </p>
                                </div>
                            </div>
                        </VCol>
                    </VRow>
                </VCardText>
                
                <!-- Actions -->
                <VDivider />
                <VCardActions class="pa-6 d-flex justify-end">
                    <VBtn 
                        v-if="canDeleteContratos"
                        variant="text" 
                        color="error" 
                        class="me-2"
                        @click="deleteAgreement" 
                        :loading="isLoading"
                    >
                        <VIcon start>ri-delete-bin-6-line</VIcon>
                        Eliminar
                    </VBtn>
                    <VBtn 
                        variant="elevated" 
                        color="primary" 
                        @click="isAgreementDetailsDialogVisible = false"
                    >
                        Cerrar
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>

        <!-- Diálogo de confirmación de eliminación -->
        <VDialog v-model="isDeleteConfirmDialogVisible" max-width="400">
            <VCard>
                <VCardTitle class="text-h6">Confirmar eliminación</VCardTitle>
                <VCardText>
                    ¿Está seguro que desea eliminar este registro? Esta acción no se puede deshacer.
                </VCardText>
                <VCardActions>
                    <VSpacer />
                    <VBtn color="primary" variant="text" @click="isDeleteConfirmDialogVisible = false">
                        Cancelar
                    </VBtn>
                    <VBtn color="error" variant="flat" @click="deleteItem">
                        Eliminar
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import AddAPBDialog from '@/components/dialogs/settings/apb/AddAPBDialog.vue'
import AddAgreementDialog from '@/components/dialogs/settings/apb/AddAgreementDialog.vue'

// Sección para validar si el usuario tiene permiso de acceder a esta vista
const user = JSON.parse(localStorage.getItem("user") || "{}");
const userPermissions = user.permissions || [];

// Permisos específicos para APB
const canViewApb = userPermissions.includes("view_apb");
const canCreateApb = userPermissions.includes("create_apb");
const canEditApb = userPermissions.includes("edit_apb");
const canDeleteApb = userPermissions.includes("delete_apb");

// Permisos específicos para convenios
const canViewContratos = userPermissions.includes("view_contratos");
const canCreateContratos = userPermissions.includes("create_contratos");
const canDeleteContratos = userPermissions.includes("delete_contratos");

// Variables para búsqueda y filtrado
const searchQuery = ref('')
const originalData = ref([])
const isLoading = ref(false)
const todosLosServicios = ref([])

// Función para obtener datos de la API
const fetchData = async () => {
    isLoading.value = true
    try {
        const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/apb', {
            method: 'GET',
            onResponseError({ response }) {
                console.error('Error al obtener conceptos de servicio:', response)
            }
        })

        console.log('Respuesta de conceptos de servicio:', response)

        if (response && response.data && Array.isArray(response.data)) {
            originalData.value = response.data
        } else if (response && Array.isArray(response)) {
            originalData.value = response
        } else {
            console.warn('Formato de respuesta inesperado para conceptos de servicio:', response)
            originalData.value = []
        }

        // Aplicar filtros actuales
        filterData()
    } catch (error) {
        console.error('Error al obtener conceptos de servicio:', error)
        originalData.value = []
    } finally {
        isLoading.value = false
    }
}

// Función para filtrar datos según la búsqueda
const filterData = () => {
    // Si no hay búsqueda, mostrar todos los datos
    if (!searchQuery.value) {
        filteredData.value = originalData.value
        return
    }

    // Filtrar datos que coincidan con la búsqueda (insensible a mayúsculas/minúsculas)
    const query = searchQuery.value.toLowerCase()
    filteredData.value = originalData.value.filter(item => {
        return item.name.toLowerCase().includes(query) ||
            item.number.toLowerCase().includes(query) ||
            (item.phone && item.phone.toLowerCase().includes(query))
    })
}

// Datos filtrados (inicialmente vacíos hasta que se carguen)
const filteredData = ref([])

// Variable para el diálogo de añadir servicio
const isAddServiceDialogVisible = ref(false)
const isEditServiceDialogVisible = ref(false)
const isAgreementDialogVisible = ref(false)
const currentItem = ref(null)
const isDeleteConfirmDialogVisible = ref(false)

// Función para manejar la visibilidad del diálogo
const handleDialogVisibility = (isVisible) => {
    isAddServiceDialogVisible.value = isVisible;
    if (!isVisible) {
        currentItem.value = null;
    }
};

// Función para editar un elemento
const editItem = (item) => {
    currentItem.value = { ...item }; // Crear una copia del item
    isAddServiceDialogVisible.value = true;
};

// Función para ver detalles de un elemento
const viewDetails = (item) => {
    currentItem.value = item
    isAgreementDialogVisible.value = true
}

// Función para confirmar la eliminación de un elemento
const confirmDeleteItem = (item) => {
    currentItem.value = item
    isDeleteConfirmDialogVisible.value = true
}

// Función para eliminar un elemento
const deleteItem = async () => {
    if (!currentItem.value) return

    try {
        await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/delete/apb', {
            method: 'POST',
            body: {
                id: currentItem.value.id
            }
        })

        // Actualizar la lista después de eliminar
        fetchData()

        // Cerrar el diálogo de confirmación
        isDeleteConfirmDialogVisible.value = false
        currentItem.value = null
    } catch (error) {
        console.error('Error al eliminar el concepto de servicio:', error)
    }
}

// Headers
const headers = [
    { title: '', key: 'data-table-expand' },
    { title: 'NOMBRE', key: 'name' },
    { title: 'NIT', key: 'number' },
    { title: 'TELÉFONO', key: 'phone' },
    { title: 'ESTADO', key: 'is_active' },
    { title: 'ACCIONES', key: 'actions', sortable: false },
]

const resolveStatusVariant = (status) => {
    if (status === 1)
        return { color: 'primary', text: 'Current' }
    else if (status === 2)
        return { color: 'success', text: 'Professional' }
    else if (status === 3)
        return { color: 'error', text: 'Rejected' }
    else if (status === 4)
        return { color: 'warning', text: 'Resigned' }
    else
        return { color: 'info', text: 'Applied' }
}

// Función para obtener el tipo de empresa basado en el ID
const getTipoEmpresa = (id) => {
    switch (id) {
        case 1:
            return 'EPS'
        case 2:
            return 'IPS'
        case 3:
            return 'ARL'
        case 4:
            return 'Particular'
        default:
            return 'Otro'
    }
}

// Función para generar texto de avatar a partir del nombre
const avatarText = (name) => {
    if (!name)
        return ''

    const nameSplit = name.split(' ')
    const firstInitial = nameSplit[0].charAt(0)
    const lastInitial = nameSplit.length > 1 ? nameSplit[nameSplit.length - 1].charAt(0) : ''

    return (firstInitial + lastInitial).toUpperCase()
}

// Cargar datos cuando el componente se monta
onMounted(async () => {
    await fetchServicios(); // Primero cargamos los servicios
    fetchData(); // Luego cargamos los datos principales
})

// Variable para controlar la fila expandida
const expandedItem = ref([])

// Función para manejar la expansión de filas
const handleExpand = (items) => {
    expandedItem.value = items
}

// Función para añadir un convenio a un APB
const addAgreement = (item) => {
    currentItem.value = item;
    isAgreementDialogVisible.value = true;
};

// Función para manejar la creación de un convenio
const handleAgreementCreated = (convenio) => {
    if (!currentItem.value || !convenio) return;
    
    // Asegurarse de que el APB tenga un array de convenios
    if (!currentItem.value.convenios) {
        currentItem.value.convenios = [];
    }
    
    // Añadir el nuevo convenio al array
    currentItem.value.convenios.push(convenio);
    
    // Actualizar la lista completa
    fetchData();
};

// Variables para el diálogo de detalles de convenio
const isAgreementDetailsDialogVisible = ref(false)
const currentAgreement = ref(null)

// Función para obtener todos los servicios
const fetchServicios = async () => {
    try {
        const response = await $api('y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/concept/services', {
            method: 'GET'
        });

        if (response && Array.isArray(response)) {
            todosLosServicios.value = response;
            console.log('Servicios disponibles cargados:', todosLosServicios.value);
        }
    } catch (error) {
        console.error('Error al obtener los servicios:', error);
    }
};

// Función para obtener los nombres de los servicios contratados
const obtenerNombresServicios = (serviciosIds) => {
    try {
        if (!serviciosIds) return [];
        
        const idsArray = JSON.parse(serviciosIds);
        if (!Array.isArray(idsArray)) return [];

        return idsArray
            .map(id => {
                const servicio = todosLosServicios.value.find(s => s.id === Number(id));
                return servicio ? servicio.name : null;
            })
            .filter(nombre => nombre !== null);
    } catch (error) {
        console.error('Error al procesar servicios:', error);
        return [];
    }
};

// Modificar la función viewAgreementDetails para incluir los servicios
const viewAgreementDetails = (agreement) => {
    currentAgreement.value = {
        ...agreement,
        serviciosNombres: obtenerNombresServicios(agreement.contracted_services)
    };
    isAgreementDetailsDialogVisible.value = true;
};

// Función para formatear fechas
const formatDate = (dateString) => {
    if (!dateString) return 'No especificada'
    
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

// Función para formatear moneda
const formatCurrency = (value) => {
    if (!value) return '$0'
    
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(value)
}

// Función para obtener el tipo de convenio en formato legible
const getTipoConvenio = (type) => {
    const tipos = {
        'subsidiado': 'Subsidiado',
        'contributivo': 'Contributivo',
        'fuerzas_militares': 'Fuerzas Militares',
        'particular': 'Particular'
    }
    
    return tipos[type] || type
}

// Función para eliminar un convenio
const deleteAgreement = async () => {
    if (!currentAgreement.value) return

    try {
        await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/delete/agreement', {
            method: 'POST',
            body: {
                id: currentAgreement.value.id
            }
        })

        // Cerrar el diálogo y actualizar la lista
        isAgreementDetailsDialogVisible.value = false
        fetchData()
    } catch (error) {
        console.error('Error al eliminar el convenio:', error)
    }
}

// Añadir las nuevas funciones auxiliares en la sección de script
const getModalidadContratacion = (modalidad) => {
    const modalidades = {
        'capitacion': 'Capitación',
        'evento': 'Evento',
        'paquete': 'Paquete',
        'pgp': 'Presupuesto Global Prospectivo',
        'mixta': 'Mixta'
    };
    return modalidades[modalidad] || modalidad;
};

const getNivelComplejidad = (nivel) => {
    const niveles = {
        'baja': 'Baja',
        'media': 'Media',
        'alta': 'Alta'
    };
    return niveles[nivel] || nivel;
};

const getPeriodicidad = (periodicidad) => {
    const periodicidades = {
        'quincenal': 'Quincenal',
        'mensual': 'Mensual',
        'bimestral': 'Bimestral',
        'trimestral': 'Trimestral',
        'semestral': 'Semestral',
        'anual': 'Anual',
        'contra_prestacion': 'Contra prestación'
    };
    return periodicidades[periodicidad] || periodicidad;
};

const getModalidadColor = (modalidad) => {
    const colores = {
        'capitacion': 'success',
        'evento': 'info',
        'paquete': 'warning',
        'pgp': 'primary',
        'mixta': 'secondary'
    };
    return colores[modalidad] || 'primary';
};

const getComplejidadColor = (nivel) => {
    const colores = {
        'baja': 'success',
        'media': 'warning',
        'alta': 'error'
    };
    return colores[nivel] || 'primary';
};

// Validación de permisos para acceder a la página
definePage({
  meta: {
    permission: 'all'
  },
});
</script>

<style scoped>
/* Estilos para la tabla */
:deep(.v-data-table) {
    border-radius: 8px;
    overflow: hidden;
}

h1 {
    color: #42b983;
    text-align: center;
    margin-top: 60px;
}
.c-primary {
    color: #0099af;
}
</style>
