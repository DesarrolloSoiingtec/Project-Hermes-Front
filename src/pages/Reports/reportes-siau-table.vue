<template>
    <div>
      <!-- Selector de rango de fechas -->
      <div class="mb-4" style="display: flex; gap: 12px;">
        <VBtn
          v-for="btn in botones"
          :key="btn.ruta"
          :color="route.path === btn.ruta ? 'primary' : 'primary'"
          :variant="route.path === btn.ruta ? 'tonal' : 'outlined'"
          @click="router.push(btn.ruta)"
        >
          {{ btn.label }}
        </VBtn>
      </div>

      <!-- Selector de rango de fechas -->
      <VCard class="mb-6">
        <VCardText>
          <div class="d-flex align-center flex-wrap gap-4">
            <VTextField
              v-model="fechaInicio"
              label="Fecha de inicio"
              type="date"
              class="flex-grow-1"
              hide-details
              density="comfortable"
              @update:model-value="validarRangoFechas"
            ></VTextField>
            
            <VTextField
              v-model="fechaFin"
              label="Fecha final"
              type="date"
              class="flex-grow-1"
              hide-details
              density="comfortable"
              @update:model-value="validarRangoFechas"
            ></VTextField>

            <VSelect
              v-model="sedeSeleccionada"
              :items="sedesConTodas"
              item-title="name"
              item-value="id"
              label="Sedes"
              class="flex-grow-1"
              hide-details
              density="comfortable"
              :loading="cargandoSedes"
            ></VSelect>
  
            <VBtn
              color="primary"
              :disabled="!fechasValidas"
              @click="aplicarRangoFechas"
              :loading="cargandoDatos"
            >
              Aplicar Filtros
            </VBtn>
          </div>
          <div v-if="errorFechas" class="text-error mt-2 text-caption">
            {{ errorFechas }}
          </div>
        </VCardText>
      </VCard>

      <!-- Nueva tarjeta con la tabla -->
      <VCard>
        <VProgressLinear
          v-if="cargandoDatos"
          indeterminate
          color="primary"
          height="2"
          class="mb-0"
        />
        <VProgressLinear
          v-if="cargandoSedes"
          indeterminate
          color="primary"
          height="2"
          class="mb-0"
        />
        <VCardText>
          <div class="d-flex flex-column mb-2">
            <div class="d-flex justify-space-between align-center mb-2 gap-2">
              <span class="text-h6">Inasistencias por Servicio</span>
              <div class="d-flex gap-2">
                <VBtn
                  :loading="exportandoPDF"
                  :disabled="!tableData.length"
                  color="error"
                  icon="ri-file-pdf-2-line"
                  @click="exportarPDF"
                  size="small"
                />
                <VBtn
                  :loading="exportandoExcel"
                  :disabled="!tableData.length"
                  color="success"
                  icon="ri-file-excel-line"
                  @click="exportarExcel"
                  size="small"
                />
              </div>
            </div>

            <VTextField
              v-model="busqueda"
              placeholder="Buscar por cups, descripción o agrupador..."
              density="compact"
              prepend-inner-icon="ri-search-line"
              hide-details
              variant="outlined"
              class="mb-2"
              clearable
            />

            <div class="d-flex justify-space-between align-items-center mb-2">
              <small class="text-caption text-grey">
                {{ tableDataFiltrados.length }} de {{ tableData.length }} registros
              </small>
            </div>
          </div>

          <VDataTable
            :headers="headers"
            :items="tableDataFiltrados"
            :items-per-page="5"
            class="text-no-wrap"
          />
        </VCardText>
      </VCard>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { $api } from '@/utils/api';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useRoute, useRouter } from 'vue-router';

// Definir el permiso necesario para visualizar la página
definePage({
  meta: {
    permission: 'view_siau_report'
  }
});

const route = useRoute();
const router = useRouter();

const botones = [
  { label: 'Reporte General', ruta: '/siau/reporte-capacitados' },
  { label: 'Reporte Detallado', ruta: '/siau/reporte-capacitados-detallado' },
  { label: 'Estadísticas', ruta: '/siau/reporte-capacitados-graficos' },
];

// Variables para el selector de fechas
const fechaInicio = ref('');
const fechaFin = ref('');
const errorFechas = ref('');
const fechasValidas = ref(false);
const cargandoDatos = ref(false);

// Variables para el selector de sedes
const sedes = ref([]);
const sedeSeleccionada = ref(null);
const cargandoSedes = ref(false);

// Variables para el estado de exportación
const exportandoPDF = ref(false);
const exportandoExcel = ref(false);

// Computed property para incluir la opción "Todas"
const sedesConTodas = computed(() => {
  return [
    { id: '%', name: 'Todas' },
    ...sedes.value
  ];
});

// Variable para la búsqueda
const busqueda = ref('');

// Datos filtrados según la búsqueda
const tableDataFiltrados = computed(() => {
  if (!busqueda.value) return tableData.value;

  const terminoBusqueda = busqueda.value.toLowerCase().trim();
  return tableData.value.filter(item =>
    item.cups.toLowerCase().includes(terminoBusqueda) ||
    item.descripcion.toLowerCase().includes(terminoBusqueda) ||
    item.agrupador.toLowerCase().includes(terminoBusqueda)
  );
});

// Configuración de la tabla
const headers = [
  {
    title: 'Cups',
    key: 'cups',
    align: 'start',
  },
  {
    title: 'Descripción',
    key: 'descripcion',
    align: 'start',
  },
  {
    title: 'Agrupador',
    key: 'agrupador',
    align: 'start',
  },
  {
    title: 'Cantidad',
    key: 'cantidad',
    align: 'start',
  },
  {
    title: 'Sede',
    key: 'sede',
    align: 'start',
  },
];

// Datos de ejemplo para la tabla
const tableData = ref([]);

// Función para formatear fecha a YYYY-MM-DD
const formatearFecha = (fecha) => {
  // Crear el objeto Date
  const d = new Date(fecha);

  // Obtener la hora UTC y restar 5 horas para Bogotá (GMT-5)
  d.setUTCHours(d.getUTCHours() - 5);

  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hour = String(d.getUTCHours()).padStart(2, '0');
  const minute = String(d.getUTCMinutes()).padStart(2, '0');
  const second = String(d.getUTCSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

// Función para formatear solo la fecha (sin hora)
const formatearSoloFecha = (fecha) => {
  const d = new Date(fecha);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Función para establecer fechas por defecto
const establecerFechasIniciales = () => {
  const hoy = new Date();
  const hace7Dias = new Date(hoy);
  hace7Dias.setDate(hoy.getDate() - 7);
  
  fechaInicio.value = formatearSoloFecha(hace7Dias);
  fechaFin.value = formatearSoloFecha(hoy);
  fechasValidas.value = true;
};

// Función para validar el rango de fechas
const validarRangoFechas = () => {
  errorFechas.value = '';
  fechasValidas.value = false;

  if (!fechaInicio.value || !fechaFin.value) {
    return;
  }

  const inicio = new Date(fechaInicio.value);
  const fin = new Date(fechaFin.value);

  if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
    errorFechas.value = 'Por favor, ingrese fechas válidas';
    return;
  }

  if (inicio > fin) {
    errorFechas.value = 'La fecha de inicio no puede ser posterior a la fecha final';
    return;
  }

  fechasValidas.value = true;
};

// Función para obtener los datos de la tabla
const obtenerDatosTabla = async (fechaInicio, fechaFin, sedeId) => {
  try {
    console.log('Parámetros de la petición:', {
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      sede_id: sedeId
    });

    const response = await $api(`bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/table/grap/info?fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}&sede_id=${sedeId}`, {
      method: 'GET'
    });

    console.log('Respuesta de la API:', response);

    if (response && response.data) {
      console.log('Datos recibidos:', response.data);
      // Mapear los datos recibidos a las claves que espera la tabla
      tableData.value = response.data.map(item => ({
        cups: item.service_cups,
        descripcion: item.service_name,
        agrupador: item.concept_service_name,
        cantidad: item.total,
        sede: item.branch_name
      }));
    } else {
      console.error('No se encontraron datos en la respuesta');
      tableData.value = [];
    }
  } catch (error) {
    console.error('Error al obtener los datos de la tabla:', error);
    console.log('Detalles del error:', {
      mensaje: error.message,
      respuesta: error.response?.data,
      estado: error.response?.status,
      config: error.config
    });
    tableData.value = [];
  }
};

// Función para aplicar el rango de fechas
const aplicarRangoFechas = async () => {
  if (!fechasValidas.value) return;
  
  cargandoDatos.value = true;
  try {
    console.log('Iniciando aplicación de filtros...');
    // Ajustar la fecha final sumándole un día
    const fechaFinAjustada = new Date(fechaFin.value);
    fechaFinAjustada.setDate(fechaFinAjustada.getDate() + 1);
    const fechaFinFormateada = formatearFecha(fechaFinAjustada);
    
    console.log('Valores antes de la petición:', {
      fechaInicio: fechaInicio.value,
      fechaFin: fechaFinFormateada,
      sede: sedeSeleccionada.value
    });

    // Llamar a la función para obtener los datos de la tabla
    await obtenerDatosTabla(fechaInicio.value, fechaFinFormateada, sedeSeleccionada.value);

  } catch (error) {
    console.error('Error al procesar fechas:', error);
  } finally {
    cargandoDatos.value = false;
  }
};

// Función para obtener las sedes
const obtenerSedes = async () => {
  cargandoSedes.value = true;
  try {
    const response = await $api('u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/get/active/branch', {
      method: 'GET'
    });
    console.log('Respuesta completa de la API:', response);
    
    // Validamos si existe la propiedad branches en la respuesta
    if (response && response.branches) {
      console.log('Datos de las sedes:', response.branches);
      sedes.value = response.branches;
      // Establecemos la primera sede como valor por defecto si hay sedes disponibles
      if (sedes.value.length > 0) {
        sedeSeleccionada.value = sedes.value[0].id;
      }
    } else {
      console.error('No se encontraron datos de sedes en la respuesta');
      sedes.value = [];
    }
  } catch (error) {
    console.error('Error al obtener las sedes:', error);
    console.log('Detalles del error:', {
      mensaje: error.message,
      respuesta: error.response?.data,
      estado: error.response?.status
    });
    sedes.value = [];
  } finally {
    cargandoSedes.value = false;
  }
};

// Función para exportar a PDF
const exportarPDF = async () => {
  if (!tableData.value.length) return;

  exportandoPDF.value = true;
  try {
    const doc = new jsPDF();

    // Carga la imagen local como base64
    const logoBase64 = await getBase64FromUrl('/images/svg/MedyserLogo.jpg');
    // Logo proporcionado, proporción adecuada
    doc.addImage(logoBase64, 'JPEG', 14, 10, 64, 16); // ancho 32, alto 18

    // Datos de la empresa a la derecha del logo
    doc.setFontSize(6); // Más pequeño
    doc.setTextColor(120, 120, 120); // Gris claro
    doc.setFont('helvetica', 'bold');
    doc.text('NIT. 900,262,463-5', 196, 15, { align: 'right' });
    doc.text('TEL. (607)6978555', 196, 18, { align: 'right' });
    doc.text('MEDYSER IPS S.A.S.', 196, 21, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text('DIR. CRA. 35 # 38 - 10, B/MANGA', 196, 24, { align: 'right' });
    doc.setTextColor(68, 68, 68); // Restaurar color para el resto del documento

    // Línea divisoria fina y gris
    doc.setDrawColor(211, 211, 211); // Gris claro
    doc.setLineWidth(0.5);
    doc.line(14, 30, 196, 30);

    // Título centrado debajo de la línea
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(68, 68, 68); // Gris oscuro
    doc.text('INFORME GLOBAL DE INASISTENCIAS POR SEDE', 105, 38, { align: 'center' });

    // Párrafo descriptivo debajo del título
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120); // Gris claro
    const descripcion = 'Este informe tiene la finalidad de contabilizar las inasistencias a citas médicas, organizando los registros por servicio, concepto de servicio (código CUPS, descripción y agrupador) y por sede. Muestra de forma clara y cuantitativa cuántos pacientes no asistieron a sus citas programadas, facilitando la identificación de los servicios y sedes con mayor tasa de inasistencia. Su propósito es generar insumos precisos para definir e implementar acciones de mejora que optimicen la ocupación de la agenda, reduzcan el desperdicio de tiempo y recursos, y aumenten la eficiencia operativa.';
    const splitDescripcion = doc.splitTextToSize(descripcion, 182);
    const interlineado = 5;
    splitDescripcion.forEach((line, i) => {
      doc.text(line, 14, 44 + i * interlineado, { align: 'justify' });
    });
    doc.setTextColor(68, 68, 68); // Restaurar color para el resto del documento

    // Reducir aún más el espacio entre el párrafo y los datos generales
    let y = 44 + splitDescripcion.length * 5 + 4;

    // Definir nombreSede antes de usarlo
    const sedeObj = sedes.value.find(s => s.id === sedeSeleccionada.value);
    let nombreSede = '-';
    if (sedeSeleccionada.value === '%') {
      nombreSede = 'Todas';
    } else if (sedeObj) {
      nombreSede = sedeObj.name;
    }

    // Unificar los datos en una sola línea y centrarla
    doc.setFont('helvetica', 'bold');
    const textoPeriodo = 'Periodo analizado:';
    const textoFechas = `Fecha inicial ${fechaInicio.value} y Fecha final ${fechaFin.value}`;
    const textoCompleto = `${textoPeriodo} ${textoFechas}`;
    doc.text(textoCompleto, 105, y, { align: 'center' });
    y += 2;

    // Mostrar la cantidad de registros como texto normal alineado a la izquierda
    y += 6;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 120, 120); // Azul Medyser
    doc.text(`CUPS encontrados: ${tableData.value.length}`, 14, y);
    doc.setTextColor(120, 120, 120); // Restaurar color
    y += 3;

    // Tabla de datos
    const tableColumn = headers.map(header => header.title);
    const tableRows = tableData.value.map(item => [
      item.cups,
      item.descripcion,
      item.agrupador,
      item.cantidad,
      item.sede
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: y,
      theme: 'grid',
      styles: {
        fontSize: 8,
        cellPadding: 2,
        textColor: [68, 68, 68],
        font: 'helvetica',
      },
      headStyles: {
        fillColor: [8, 147, 168],
        textColor: 255
      },
      margin: { left: 14, right: 14 },
      didDrawPage: function (data) {
        const pageHeight = doc.internal.pageSize.getHeight();
        const marginBottom = 10;
        const lineY = pageHeight - marginBottom - 6;
        const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
        const pageCount = doc.internal.getNumberOfPages();

        // Mostrar el número de página en todas las páginas
        doc.setFontSize(9);
        doc.setTextColor(120, 120, 120);
        doc.setFont('helvetica', 'normal');
        doc.text(`Página ${pageNumber} de ${pageCount}`, 196, lineY + 6, { align: 'right' });

        // Solo mostrar la línea divisoria y la información de generación en la última página
        if (pageNumber === pageCount) {
          let userInfo = '';
          try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user) {
              userInfo = `Generado por: ${user.name || ''} ${user.lastname || ''}`;
            }
          } catch (e) {}
          const fechaGeneracion = `Fecha de generación: ${formatearFecha(new Date())}`;
          const pieDePagina = `${fechaGeneracion}   |   ${userInfo}`;

          doc.setDrawColor(211, 211, 211);
          doc.setLineWidth(0.5);
          doc.line(14, lineY, 196, lineY);

          doc.text(pieDePagina, 14, lineY - 3, { align: 'left', maxWidth: 180 });
        }
      }
    });

    console.log('Antes de guardar PDF');
    doc.save(`reporte_siau_${fechaInicio.value}_${fechaFin.value}.pdf`);
    console.log('Después de guardar PDF');
  } catch (error) {
    console.error('Error al exportar PDF:', error);
  } finally {
    exportandoPDF.value = false;
  }
};

// Función para exportar a Excel
const exportarExcel = () => {
  if (!tableData.value.length) return;
  
  exportandoExcel.value = true;
  try {
    // Preparar los datos para Excel
    const excelData = tableData.value.map(item => ({
      'Cups': item.cups,
      'Descripción': item.descripcion,
      'Agrupador': item.agrupador,
      'Cantidad': item.cantidad,
      'Sede': item.sede
    }));

    // Crear una nueva hoja de cálculo
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();

    // Definir el estilo para los encabezados
    const headerStyle = {
      fill: { fgColor: { rgb: "4F81BD" } }, // Color azul
      font: { color: { rgb: "FFFFFF" }, bold: true }, // Texto blanco y negrita
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" }
      }
    };

    // Aplicar el estilo a los encabezados
    const range = XLSX.utils.decode_range(worksheet['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!worksheet[address]) continue;
      worksheet[address].s = headerStyle;
    }

    // Ajustar el ancho de las columnas
    const wscols = [
      { wch: 15 }, // Cups
      { wch: 40 }, // Descripción
      { wch: 20 }, // Agrupador
      { wch: 10 }, // Cantidad
      { wch: 20 }  // Sede
    ];
    worksheet['!cols'] = wscols;

    // Agregar la hoja al libro
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte SIAU');

    // Guardar el archivo
    XLSX.writeFile(workbook, `reporte_siau_${fechaInicio.value}_${fechaFin.value}.xlsx`);
  } catch (error) {
    console.error('Error al exportar Excel:', error);
  } finally {
    exportandoExcel.value = false;
  }
};

// Mounted hook para establecer fechas iniciales y obtener sedes
onMounted(async () => {
  try {
    establecerFechasIniciales();
    await obtenerSedes();
    
    // Solo llamamos a obtenerDatosTabla si tenemos una sede seleccionada
    if (sedeSeleccionada.value) {
      await obtenerDatosTabla(fechaInicio.value, fechaFin.value, sedeSeleccionada.value);
    }
  } catch (error) {
    console.error('Error durante la inicialización:', error);
  }
});

function getBase64FromUrl(url) {
  return fetch(url)
    .then(response => response.blob())
    .then(blob => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }));
}
</script>

<style scoped>
.date-picker :deep(.v-field__input) {
  padding-top: 8px;
  padding-bottom: 8px;
}
</style>
