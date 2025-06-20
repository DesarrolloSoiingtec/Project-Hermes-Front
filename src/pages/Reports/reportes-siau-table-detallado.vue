<template>
  <div>
    <!-- Botones de navegación -->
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

    <!-- Tabla de servicios del paciente -->
    <div>
      <!-- Resto del código existente... -->

      <!-- Tabla de servicios del paciente -->
      <VCard class="mt-8">
        <VCardText>
          <div class="d-flex flex-column mb-2">
            <div class="d-flex justify-space-between align-center mb-2">
              <span class="text-h6">Inasistencias por Usuario</span>
              <div class="d-flex gap-2">
                <VBtn
                  color="error"
                  icon="ri-file-pdf-2-line"
                  @click="exportarPDF"
                  :disabled="!servicioItems.length"
                  :loading="exportandoPDF"
                  size="small"
                />
                <VBtn
                  color="success"
                  icon="ri-file-excel-line"
                  @click="exportarExcel"
                  :disabled="!servicioItems.length"
                  :loading="exportando"
                  size="small"
                />
              </div>
            </div>

            <VTextField
              v-model="busqueda"
              placeholder="Buscar por paciente, documento, cups, descripción o concepto..."
              density="compact"
              prepend-inner-icon="ri-search-line"
              hide-details
              variant="outlined"
              class="mb-2"
              clearable
            />

            <div class="d-flex justify-space-between align-items-center mb-2">
              <small class="text-caption text-grey">
                {{ servicioItemsFiltrados.length }} de {{ servicioItems.length }} registros
              </small>
            </div>
          </div>
          <VDataTable
            :headers="servicioHeaders"
            :items="servicioItemsFiltrados"
            :items-per-page="10"
            class="text-no-wrap"
            :loading="cargandoServicios"
          />
        </VCardText>
      </VCard>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { $api } from '@/utils/api';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// AÃ±ade esta variable de estado
const exportando = ref(false)
const exportandoPDF = ref(false)

// Añade esta función antes del onMounted
const exportarExcel = async () => {
  if (!servicioItems.value.length) return

  exportando.value = true

  try {
    // Crear una hoja de cálculo
    const worksheet = XLSX.utils.json_to_sheet(servicioItems.value)

    // Configurar anchos de columna
    const wscols = servicioHeaders.map(() => ({ wch: 20 }))
    worksheet['!cols'] = wscols

    // Crear libro y aÃ±adir la hoja
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Servicios por paciente')

    // Generar el nombre del archivo con la fecha actual
    const fechaActual = new Date().toISOString().split('T')[0]
    const nombreArchivo = `Reporte_Servicios_${fechaActual}.xlsx`

    // Exportar a Excel
    XLSX.writeFile(workbook, nombreArchivo)

    console.log('Excel exportado correctamente')
  } catch (error) {
    console.error('Error al exportar a Excel:', error)
  } finally {
    exportando.value = false
  }
}


// Variable para el buscador
const busqueda = ref('')

// Computed property para filtrar los resultados según la búsqueda
const servicioItemsFiltrados = computed(() => {
  if (!busqueda.value) return servicioItems.value

  const termino = busqueda.value.toLowerCase()
  return servicioItems.value.filter(item =>
    (item.paciente && item.paciente.toLowerCase().includes(termino)) ||
    (item.documento && item.documento.toLowerCase().includes(termino)) ||
    (item.cups && item.cups.toLowerCase().includes(termino)) ||
    (item.descripcion && item.descripcion.toLowerCase().includes(termino)) ||
    (item.concepto_servicio && item.concepto_servicio.toLowerCase().includes(termino))
  )
})

// AÃ±ade esta función para exportar a PDF
// const exportarPDF = async () => {
//   if (!servicioItems.value.length) return;
//
//   exportandoPDF.value = true;
//   try {
//     const doc = new jsPDF();
//
//     // Función para convertir imagen URL a base64
//     const getBase64FromUrl = async (url) => {
//       return new Promise((resolve, reject) => {
//         const img = new Image();
//         img.crossOrigin = 'Anonymous';
//         img.onload = () => {
//           const canvas = document.createElement('canvas');
//           canvas.width = img.width;
//           canvas.height = img.height;
//           const ctx = canvas.getContext('2d');
//           ctx.drawImage(img, 0, 0);
//           resolve(canvas.toDataURL('image/jpeg'));
//         };
//         img.onerror = (error) => reject(error);
//         img.src = url;
//       });
//     };
//
//     // Carga la imagen local como base64
//     const logoBase64 = await getBase64FromUrl('/images/svg/MedyserLogo.jpg');
//     doc.addImage(logoBase64, 'JPEG', 14, 10, 64, 16);
//
//     // Datos de la empresa a la derecha del logo
//     doc.setFontSize(6);
//     doc.setTextColor(120, 120, 120);
//     doc.setFont('helvetica', 'bold');
//     doc.text('NIT. 900,262,463-5', 196, 15, { align: 'right' });
//     doc.text('TEL. (607)6978555', 196, 18, { align: 'right' });
//     doc.text('MEDYSER IPS S.A.S.', 196, 21, { align: 'right' });
//     doc.setFont('helvetica', 'normal');
//     doc.text('DIR. CRA. 35 # 38 - 10, B/MANGA', 196, 24, { align: 'right' });
//     doc.setTextColor(68, 68, 68);
//
//     // Línea divisoria fina y gris
//     doc.setDrawColor(211, 211, 211);
//     doc.setLineWidth(0.5);
//     doc.line(14, 30, 196, 30);
//
//     // Título centrado debajo de la línea
//     doc.setFontSize(12);
//     doc.setFont('helvetica', 'bold');
//     doc.setTextColor(68, 68, 68);
//     doc.text('INFORME DETALLADO DE SERVICIOS POR PACIENTE', 105, 38, { align: 'center' });
//
//     // Párrafo descriptivo debajo del título
//     doc.setFontSize(8);
//     doc.setFont('helvetica', 'normal');
//     doc.setTextColor(120, 120, 120);
//     const descripcion = 'Este informe detalla los servicios prestados a cada paciente, organizando los registros por paciente, documento, servicio (código CUPS y descripción), concepto de servicio y sede. Muestra de forma clara y cuantitativa la información completa de los servicios prestados, facilitando el seguimiento y análisis de la atención brindada a cada paciente. Su propósito es proporcionar información detallada para mejorar la trazabilidad de los servicios y optimizar la gestión de recursos.';
//     const splitDescripcion = doc.splitTextToSize(descripcion, 182);
//     const interlineado = 5;
//     splitDescripcion.forEach((line, i) => {
//       doc.text(line, 14, 44 + i * interlineado, { align: 'justify' });
//     });
//     doc.setTextColor(68, 68, 68);
//
//     // Reducir el espacio entre el párrafo y los datos generales
//     let y = 44 + splitDescripcion.length * 5 + 4;
//
//     // Definir nombreSede
//     const sedeObj = sedes.value.find(s => s.id === sedeSeleccionada.value);
//     let nombreSede = '-';
//     if (sedeSeleccionada.value === '%') {
//       nombreSede = 'Todas';
//     } else if (sedeObj) {
//       nombreSede = sedeObj.name;
//     }
//
//     // Unificar los datos en una sola línea y centrarla
//     doc.setFont('helvetica', 'bold');
//     const textoPeriodo = 'Periodo analizado:';
//     const textoFechas = `Fecha inicial ${fechaInicio.value} y Fecha final ${fechaFin.value}`;
//     const textoCompleto = `${textoPeriodo} ${textoFechas}`;
//     doc.text(textoCompleto, 105, y, { align: 'center' });
//     y += 2;
//
//     // Mostrar la cantidad de registros
//     y += 6;
//     doc.setFontSize(8);
//     doc.setFont('helvetica', 'bold');
//     doc.setTextColor(120, 120, 120);
//     doc.text(`Servicios encontrados: ${servicioItems.value.length}`, 14, y);
//     doc.setTextColor(120, 120, 120);
//     y += 3;
//
//     // Tabla de datos con el nuevo formato
//     const tableColumn = [
//       'PACIENTE',
//       'SERVICIO',
//       'APB/CONVENIO',
//       'SEDE'
//     ];
//
//     const tableRows = servicioItems.value.map(item => [
//       `${item.documento} ${item.paciente}`,
//       `${item.cups} - ${item.descripcion}`,
//       item.apb_convenio,
//       item.sede
//     ]);
//
//     autoTable(doc, {
//       head: [tableColumn],
//       body: tableRows,
//       startY: y,
//       theme: 'grid',
//       styles: {
//         fontSize: 8,
//         cellPadding: 2,
//         textColor: [68, 68, 68],
//         font: 'helvetica',
//       },
//       headStyles: {
//         fillColor: [8, 147, 168],
//         textColor: 255
//       },
//       // Aumenta este valor para que la tabla respete el espacio del pie de página
//       margin: { left: 14, right: 14, bottom: 25 },
//       didDrawPage: function (data) {
//         // No dibujamos nada en didDrawPage
//       }
//     });
//
//     // Después de generar todas las páginas, ajusta la posición del pie de página
//     const totalPages = doc.internal.getNumberOfPages();
//     for (let i = 1; i <= totalPages; i++) {
//       doc.setPage(i);
//       doc.setFontSize(9);
//       doc.setTextColor(120, 120, 120);
//       const pageHeight = doc.internal.pageSize.getHeight();
//       // Reduce este valor para bajar la posición del pie de página
//       const marginBottom = 15;
//       const lineY = pageHeight - marginBottom;
//
//       // Añadir paginación en todas las páginas
//       doc.text(`Página ${i} de ${totalPages}`, 196, lineY + 6, { align: 'right' });
//
//       // Añadir pie de página solo en la última página
//       if (i === totalPages) {
//         // Información de generación y usuario
//         let userInfo = '';
//         try {
//           const user = JSON.parse(localStorage.getItem('user'));
//           if (user) {
//             userInfo = `Generado por: ${user.name || ''} ${user.lastname || ''}`;
//           }
//         } catch (e) {}
//
//         const formatearFecha = (fecha) => {
//           const d = new Date(fecha);
//           return d.toLocaleDateString('es-ES');
//         };
//
//         const fechaGeneracion = `Fecha de generación: ${formatearFecha(new Date())}`;
//         const pieDePagina = `${fechaGeneracion}   |   ${userInfo}`;
//
//         // Línea divisoria
//         doc.setDrawColor(211, 211, 211);
//         doc.setLineWidth(0.5);
//         doc.line(14, lineY, 196, lineY);
//
//         doc.text(pieDePagina, 14, lineY - 3, { align: 'left', maxWidth: 180 });
//       }
//     }
//
//     doc.save(`Reporte_Servicios_${fechaInicio.value}_${fechaFin.value}.pdf`);
//   } catch (error) {
//     console.error('Error al exportar a PDF:', error);
//   } finally {
//     exportandoPDF.value = false;
//   }
// };

const exportarPDF = async () => {
  if (!servicioItems.value.length) return;

  exportandoPDF.value = true;
  try {
    // Crear documento en formato horizontal
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    // Función para convertir imagen URL a base64
    const getBase64FromUrl = async (url) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/jpeg'));
        };
        img.onerror = (error) => reject(error);
        img.src = url;
      });
    };

    // Carga la imagen local como base64
    const logoBase64 = await getBase64FromUrl('/images/svg/MedyserLogo.jpg');
    doc.addImage(logoBase64, 'JPEG', 14, 10, 64, 16);

    // Datos de la empresa a la derecha del logo (ajustados para formato horizontal)
    doc.setFontSize(6);
    doc.setTextColor(120, 120, 120);
    doc.setFont('helvetica', 'bold');
    doc.text('NIT. 900,262,463-5', 280, 15, { align: 'right' });
    doc.text('TEL. (607)6978555', 280, 18, { align: 'right' });
    doc.text('MEDYSER IPS S.A.S.', 280, 21, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text('DIR. CRA. 35 # 38 - 10, B/MANGA', 280, 24, { align: 'right' });
    doc.setTextColor(68, 68, 68);

    // Línea divisoria fina y gris
    doc.setDrawColor(211, 211, 211);
    doc.setLineWidth(0.5);
    doc.line(14, 30, 280, 30);

    // Título centrado debajo de la línea
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(68, 68, 68);
    doc.text('INFORME DETALLADO DE SERVICIOS POR PACIENTE', 147, 38, { align: 'center' });

    // Párrafo descriptivo debajo del título
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    const descripcion = 'Este informe detalla los servicios prestados a cada paciente, organizando los registros por paciente, documento, servicio (código CUPS y descripción), concepto de servicio y sede. Muestra de forma clara y cuantitativa la información completa de los servicios prestados, facilitando el seguimiento y análisis de la atención brindada a cada paciente. Su propósito es proporcionar información detallada para mejorar la trazabilidad de los servicios y optimizar la gestión de recursos.';
    const splitDescripcion = doc.splitTextToSize(descripcion, 266);
    const interlineado = 5;
    splitDescripcion.forEach((line, i) => {
      doc.text(line, 14, 44 + i * interlineado, { align: 'justify' });
    });
    doc.setTextColor(68, 68, 68);

    // Reducir el espacio entre el párrafo y los datos generales
    let y = 44 + splitDescripcion.length * 5 + 4;

    // Definir nombreSede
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
    doc.text(textoCompleto, 147, y, { align: 'center' });
    y += 2;

    // Mostrar la cantidad de registros
    y += 6;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 120, 120);
    doc.text(`Servicios encontrados: ${servicioItems.value.length}`, 14, y);
    doc.setTextColor(120, 120, 120);
    y += 3;

    // Tabla de datos con el nuevo formato solicitado
    const tableColumn = [
      'PACIENTE',
      'CUPS Y SERVICIO',
      'APB/CONVENIO',
      'SEDE'
    ];

    const tableRows = servicioItems.value.map(item => [
      `${item.documento} ${item.paciente}`,
      `${item.cups} - ${item.descripcion}`,
      item.apb_convenio,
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
      margin: { left: 14, right: 14, bottom: 25 },
      didDrawPage: function (data) {
        // No dibujamos nada en didDrawPage
      }
    });

    // Después de generar todas las páginas, ajusta la posición del pie de página
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginBottom = 15;
      const lineY = pageHeight - marginBottom;

      // Añadir paginación en todas las páginas
      doc.text(`Página ${i} de ${totalPages}`, 280, lineY + 6, { align: 'right' });

      // Añadir pie de página solo en la última página
      if (i === totalPages) {
        // Información de generación y usuario
        let userInfo = '';
        try {
          const user = JSON.parse(localStorage.getItem('user'));
          if (user) {
            userInfo = `Generado por: ${user.name || ''} ${user.lastname || ''}`;
          }
        } catch (e) {}

        const formatearFecha = (fecha) => {
          const d = new Date(fecha);
          return d.toLocaleDateString('es-ES');
        };

        const fechaGeneracion = `Fecha de generación: ${formatearFecha(new Date())}`;
        const pieDePagina = `${fechaGeneracion}   |   ${userInfo}`;

        // Línea divisoria
        doc.setDrawColor(211, 211, 211);
        doc.setLineWidth(0.5);
        doc.line(14, lineY, 280, lineY);

        doc.text(pieDePagina, 14, lineY - 3, { align: 'left', maxWidth: 250 });
      }
    }

    doc.save(`Reporte_Servicios_${fechaInicio.value}_${fechaFin.value}.pdf`);
  } catch (error) {
    console.error('Error al exportar a PDF:', error);
  } finally {
    exportandoPDF.value = false;
  }
};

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

// Computed property para incluir la opción "Todas"
const sedesConTodas = computed(() => {
  return [
    { id: '%', name: 'Todas' },
    ...sedes.value
  ];
});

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
        sedeSeleccionada.value = '%'; // Establecemos "Todas" como valor predeterminado

        // Cargamos los datos automáticamente después de establecer la sede
        await aplicarRangoFechas();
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

// Items y estado de carga para la tabla
const servicioItems = ref([]);
const cargandoServicios = ref(false);

// Función para obtener los servicios por paciente
const obtenerServiciosPorPaciente = async () => {
  if (!fechasValidas.value) return;
  cargandoServicios.value = true;
  try {
    const sedeParam = sedeSeleccionada.value === '%' ? '%' : sedeSeleccionada.value;
    const params = new URLSearchParams({
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value,
      sede: sedeParam,
    });
    const response = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/table/detail/grap?' + params.toString(), {
      method: 'GET',
    });
    // Log para ver la respuesta completa
    console.log('Respuesta servicios por paciente:', response);
    // Mapear los datos a las columnas de la tabla
    if (response && Array.isArray(response.data)) {
      console.log('Items mapeados para la tabla:', response.data.map(item => ({
        paciente: item.user_name,
        documento: item.user_doc,
        cups: item.cups,
        descripcion: item.service,
        concepto_servicio: item.concep_service,
        cantidad: 1,
        apb_convenio: `${item.apb} - ${item.agreement}`,
        sede: item.branch,
      })));
      servicioItems.value = response.data.map(item => ({
        paciente: item.user_name,
        documento: item.user_doc,
        cups: item.cups,
        descripcion: item.service,
        concepto_servicio: item.concep_service,
        cantidad: 1,
        apb_convenio: `${item.apb} - ${item.agreement}`,
        sede: item.branch,
      }));
    } else {
      servicioItems.value = [];
    }
  } catch (error) {
    console.error('Error al obtener servicios por paciente:', error);
    servicioItems.value = [];
  } finally {
    cargandoServicios.value = false;
  }
}

// Llamar a la función al aplicar filtros
const aplicarRangoFechas = async () => {
  if (!fechasValidas.value) return;
  cargandoDatos.value = true;
  try {
    // Lógica para aplicar los filtros
    await obtenerServiciosPorPaciente();
    console.log('Aplicando filtros con fechas:', {
      fechaInicio: fechaInicio.value,
      fechaFin: fechaFin.value,
      sede: sedeSeleccionada.value
    });
  } catch (error) {
    console.error('Error al aplicar filtros:', error);
  } finally {
    cargandoDatos.value = false;
  }
}

// Mounted hook para establecer fechas iniciales y obtener sedes
onMounted(async () => {
  try {
    establecerFechasIniciales();
    await obtenerSedes();
  } catch (error) {
    console.error('Error durante la inicialización:', error);
  }
});

// Definir los headers para la tabla de servicios del paciente
const servicioHeaders = [
  { title: 'PACIENTE', value: 'paciente' },
  { title: 'DOCUMENTO', value: 'documento' },
  { title: 'CUPS', value: 'cups' },
  { title: 'DESCRIPCIÓN', value: 'descripcion' },
  { title: 'CONCEPTO SERVICIO', value: 'concepto_servicio' },
  { title: 'CANTIDAD', value: 'cantidad' },
  { title: 'APB/CONVENIO', value: 'apb_convenio' },
  { title: 'SEDE', value: 'sede' },
];

onMounted(async () => {
  try {
    establecerFechasIniciales();
    await obtenerSedes();
    // No es necesario llamar a obtenerDatosTabla aquÃ­,
    // ya que se llama dentro de obtenerSedes
  } catch (error) {
    console.error('Error durante la inicialización:', error);
  }
});

</script>

<style scoped>
.date-picker :deep(.v-field__input) {
  padding-top: 8px;
  padding-bottom: 8px;
}
</style>
