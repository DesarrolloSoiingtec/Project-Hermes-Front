<template>
  <div>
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

          <VBtn
            color="primary"
            :disabled="!fechasValidas"
            @click="aplicarRangoFechas"
            :loading="cargandoDatos"
          >
            Aplicar Fechas
          </VBtn>
        </div>
        <div v-if="errorFechas" class="text-error mt-2 text-caption">
          {{ errorFechas }}
        </div>
      </VCardText>
    </VCard>

    <!-- Primera gráfica (área) ocupa todo el ancho -->
    <VCard title="Índice de ejecución de capacitaciones" class="mb-6">
      <VProgressLinear
        v-if="cargandoArea"
        indeterminate
        color="primary"
        height="2"
        class="mb-0"
      />
      <VCardText>
        <VueApexCharts
          type="area"
          height="400"
          :options="chartConfig"
          :series="series"
        />
      </VCardText>
    </VCard>

    <!-- Organización en fila para las dos gráficas inferiores -->
    <VRow>
      <!-- Gráfica de dona (50% en pantallas medianas y grandes) -->
      <VCol cols="12" md="6">
        <VCard title="Capacitados por motivo" class="h-100">
          <VProgressLinear
            v-if="cargandoMotivos"
            indeterminate
            color="primary"
            height="2"
            class="mb-0"
          />
          <VCardText>
            <!-- Select para mostrar los registros -->
            <VSelect
              v-model="selectedMotivo"
              :items="motivosItems"
              label="Ver detalles de registros"
              class="mb-4"
              hide-details
              density="comfortable"
            >
              <template #selection="{ item }">
                <div class="d-flex align-center">
                  <VIcon
                    :color="obtenerColorMotivo(item.raw.index)"
                    class="me-2"
                    size="12"
                  >
                    ri-checkbox-blank-circle-fill
                  </VIcon>
                  {{ item.title }}
                </div>
              </template>
              <template #item="{ item, props }">
                <VListItem
                  v-bind="props"
                  :title="item.raw.title"
                >
                  <template #prepend>
                    <VIcon
                      :color="obtenerColorMotivo(item.raw.index)"
                      size="12"
                      class="me-2"
                    >
                      ri-checkbox-blank-circle-fill
                    </VIcon>
                  </template>
                </VListItem>
              </template>
            </VSelect>

            <VueApexCharts
              type="donut"
              height="350"
              :options="expenseRationChartConfig"
              :series="donutSeries"
            />
          </VCardText>
        </VCard>
      </VCol>
      
      <!-- Gráfica de barras (50% en pantallas medianas y grandes) -->
      <VCol cols="12" md="6">
        <VCard title="Capacitados por APB" class="h-100">
          <VProgressLinear
            v-if="cargandoAPB"
            indeterminate
            color="primary"
            height="2"
            class="mb-0"
          />
          <VCardText class="pt-2">
            <VueApexCharts
              type="bar"
              height="350"
              :options="barChartConfig"
              :series="barSeries"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Modal para mostrar detalles del APB -->
    <VDialog
      v-model="isModalVisible"
      width="700"
      persistent
    >
      <VCard>
        <VCardTitle class="text-h5 pa-4 d-flex justify-space-between align-center">
          <div class="d-flex align-center">
            <VIcon
              color="primary"
              class="me-2"
              size="24"
            >
              ri-arrow-right-circle-line
            </VIcon>
            <span>{{ selectedAPB?.nombre }}: {{ selectedAPB?.valor }} capacitados</span>
          </div>
          <VBtn
            icon
            variant="text"
            @click="isModalVisible = false"
          >
            <VIcon>ri-close-line</VIcon>
          </VBtn>
        </VCardTitle>

        <VDivider />

        <VCardText class="pa-4">
          <VRow v-if="selectedAPB">
            <!-- Gráfico de convenios -->
            <VCol cols="12">
              <div class="text-h6 mb-4">Distribución por Convenios</div>
              <VCard
                elevation="0"
                border
              >
                <VCardText>
                  <VueApexCharts
                    :options="conveniosChartConfig"
                    :series="conveniosSeries"
                    height="250"
                  />
                </VCardText>
              </VCard>
            </VCol>
          </VRow>
        </VCardText>

        <VDivider />

        <VCardActions class="pa-4">
          <VSpacer />
          <VBtn
            color="primary"
            variant="elevated"
            @click="isModalVisible = false"
          >
            Cerrar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, nextTick, watch } from 'vue';
import { useTheme } from 'vuetify';
import { getAreaChartSplineConfig, getDonutChartConfig, getBarChartConfig } from '@core/libs/apex-chart/apexCharConfig';
import VueApexCharts from 'vue3-apexcharts';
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
const cargandoArea = ref(false)
const cargandoMotivos = ref(false)
const cargandoAPB = ref(false)

// Paleta de colores definida
const PALETA_COLORES = [
  '#D82626', // Rojo
  '#D85126', // Naranja rojizo
  '#D87B26', // Naranja
  '#D8A626', // Amarillo anaranjado
  '#B5D826', // Lima
  '#5FD826', // Verde lima
  '#34D826', // Verde
  '#26D842', // Verde esmeralda
  '#26D86D', // Verde agua
  '#26D898', // Turquesa claro
  '#26D8C3', // Turquesa
  '#26C3D8', // Celeste
  '#2698D8', // Azul claro
  '#266DD8', // Azul
  '#2642D8', // Azul rey
  '#5F26D8', // Violeta
  '#8A26D8', // Púrpura
  '#B526D8', // Magenta
  '#D826D1', // Rosa fuerte
  '#D8267B', // Rosa
  '#D82651'  // Rosa rojizo
];

// Función simplificada para obtener colores de la paleta
const obtenerColoresDePaleta = (cantidad) => {
  const colores = [];
  
  // Llenar el array con los colores necesarios
  for (let i = 0; i < cantidad; i++) {
    // Usar el operador módulo para repetir los colores si se necesitan más
    colores.push(PALETA_COLORES[i % PALETA_COLORES.length]);
  }
  
  return colores;
};

// Función para formatear fecha a YYYY-MM-DD
const formatearFecha = (fecha) => {
  // Ajustamos la fecha para manejar la zona horaria
  const d = new Date(fecha);
  d.setMinutes(d.getMinutes() + d.getTimezoneOffset());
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
  
  fechaInicio.value = formatearFecha(hace7Dias);
  fechaFin.value = formatearFecha(hoy);
  fechasValidas.value = true;
};

// Función para cargar datos iniciales
const cargarDatosIniciales = async () => {
  cargandoDatos.value = true;
  try {
    // Ajustar la fecha final sumándole un día
    const fechaFinAjustada = new Date(fechaFin.value);
    fechaFinAjustada.setDate(fechaFinAjustada.getDate() + 1);
    const fechaFinFormateada = formatearFecha(fechaFinAjustada);

    // Cargar datos para el gráfico de área
    cargandoArea.value = true;
    try {
      const responseArea = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/get/grap/info', {
        method: 'GET',
        params: {
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFinFormateada
        }
      });
      actualizarDatosGraficos(responseArea);
    } finally {
      cargandoArea.value = false;
    }

    // Cargar datos para el gráfico de motivos
    cargandoMotivos.value = true;
    try {
      const responseMotivos = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/get/reasons/grap/info', {
        method: 'GET',
        params: {
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFinFormateada
        }
      });
      actualizarDatosMotivos(responseMotivos);
    } finally {
      cargandoMotivos.value = false;
    }

    // Cargar datos para el gráfico de APB
    cargandoAPB.value = true;
    try {
      const responseAPB = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/get/apb/agreement/grap/info', {
        method: 'GET',
        params: {
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFinFormateada
        }
      });
      actualizarDatosAPB(responseAPB);
    } finally {
      cargandoAPB.value = false;
    }

  } catch (error) {
    console.error('Error al cargar datos iniciales:', error);
  } finally {
    cargandoDatos.value = false;
  }
};

// Mounted hook para cargar datos iniciales
onMounted(() => {
  establecerFechasIniciales();
  cargarDatosIniciales();
});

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

// Función para aplicar el rango de fechas y actualizar los datos
const aplicarRangoFechas = async () => {
  if (!fechasValidas.value) return;
  
  cargandoDatos.value = true;
  try {
    // Ajustar la fecha final sumándole un día
    const fechaFinAjustada = new Date(fechaFin.value);
    fechaFinAjustada.setDate(fechaFinAjustada.getDate() + 1);
    const fechaFinFormateada = formatearFecha(fechaFinAjustada);
    
    // Actualizar gráfico de área
    cargandoArea.value = true;
    try {
      const responseArea = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/get/grap/info', {
        method: 'GET',
        params: {
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFinFormateada
        }
      });
      actualizarDatosGraficos(responseArea);
    } finally {
      cargandoArea.value = false;
    }

    // Actualizar gráfico de motivos
    cargandoMotivos.value = true;
    try {
      const responseMotivos = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/get/reasons/grap/info', {
        method: 'GET',
        params: {
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFinFormateada
        }
      });
      actualizarDatosMotivos(responseMotivos);
    } finally {
      cargandoMotivos.value = false;
    }

    // Actualizar gráfico de APB
    cargandoAPB.value = true;
    try {
      const responseAPB = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/get/apb/agreement/grap/info', {
        method: 'GET',
        params: {
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFinFormateada
        }
      });
      actualizarDatosAPB(responseAPB);
    } finally {
      cargandoAPB.value = false;
    }

  } catch (error) {
    console.error('Error al obtener datos:', error);
  } finally {
    cargandoDatos.value = false;
  }
};

// Función para actualizar los datos de los gráficos
const actualizarDatosGraficos = (response) => {

  if (!response || !response.success || !response.data) {
    console.error('Respuesta inválida o sin datos');
    return;
  }

  const data = response.data;

  if (Array.isArray(data)) {
    // Filtrar el último día (el día extra) de los datos
    const dataFiltrada = data.filter(item => {
      const fechaItem = new Date(item.fecha);
      const fechaFinal = new Date(fechaFin.value);
      return fechaItem <= fechaFinal;
    });

    // Procesar fechas para el eje X
    const fechas = dataFiltrada.map(item => {
      const [year, month, day] = item.fecha.split('-');
      const fecha = new Date(Number(year), Number(month) - 1, Number(day));
      return `${String(fecha.getDate()).padStart(2, '0')}/${String(fecha.getMonth() + 1).padStart(2, '0')}`;
    });

    // Procesar datos para cada estado
    const habilitados = dataFiltrada.map(item => Number(item.state_1) || 0);
    const enProgreso = dataFiltrada.map(item => Number(item.state_2) || 0);
    const completados = dataFiltrada.map(item => Number(item.state_3) || 0);

    // Actualizar las series con los datos procesados
    series.value = [
      {
        name: 'Pendiente',
        data: habilitados
      },
      {
        name: 'En progreso',
        data: enProgreso
      },
      {
        name: 'Culminado',
        data: completados
      }
    ];

    // Calcular el valor máximo para el eje Y
    const maxValue = Math.max(
      ...habilitados,
      ...enProgreso,
      ...completados
    );

    // Actualizar la configuración del gráfico
    chartConfig.value = {
      ...chartConfig.value,
      xaxis: {
        ...chartConfig.value.xaxis,
        categories: fechas,
        tickAmount: fechas.length,
      },
      yaxis: {
        ...chartConfig.value.yaxis,
        min: 0,
        max: Math.max(5, Math.ceil(maxValue * 1.2)),
        tickAmount: 5,
      }
    };
  }
};

// Agregar refs para el modal y datos
const isModalVisible = ref(false)
const selectedAPB = ref(null)
const selectedAPBData = ref([])
const conveniosChartConfig = ref({
  chart: {
    type: 'bar',
    height: 250,
    toolbar: {
      show: false,
    },
    fontFamily: 'Helvetica, Arial, sans-serif',
    animations: {
      enabled: true,
      dynamicAnimation: {
        speed: 350
      }
    }
  },
  plotOptions: {
    bar: {
      horizontal: true,
      barHeight: '70%',
      borderRadius: 4,
      distributed: true,
      dataLabels: {
        position: 'bottom'
      }
    },
  },
  colors: ['#836af9', '#ffe802', '#ff8131', '#28dac6', '#4f5d70', '#299aff'],
  dataLabels: {
    enabled: true,
    textAnchor: 'start',
    formatter: function (val) {
      return Math.round(val);
    },
    style: {
      fontSize: '12px',
      fontFamily: 'Helvetica, Arial, sans-serif',
    },
    offsetX: 0
  },
  tooltip: {
    enabled: true,
    y: {
      formatter: function(value) {
        return Math.round(value);
      }
    },
    custom: function({ series, seriesIndex, dataPointIndex, w }) {
      const convenioName = w.globals.labels[dataPointIndex];
      const value = Math.round(series[seriesIndex][dataPointIndex]);
      return '<div class="arrow_box" style="padding: 8px;">' +
        '<span style="font-weight: bold;">' + convenioName + '</span><br/>' +
        value + ' capacitados' +
        '</div>';
    }
  },
  xaxis: {
    min: 0,
    max: undefined,
    tickAmount: undefined,
    labels: {
      formatter: function (val) {
        return Math.round(val);
      }
    },
    axisTicks: {
      show: false
    }
  },
  grid: {
    xaxis: {
      lines: {
        show: true
      }
    },
    yaxis: {
      lines: {
        show: false
      }
    }
  },
  yaxis: {
    labels: {
      style: {
        fontSize: '12px',
        fontFamily: 'Helvetica, Arial, sans-serif',
      }
    }
  }
})

const conveniosSeries = ref([{
  name: 'Capacitados por Convenio',
  data: []
}])

// Modificar la función de selección en la configuración del gráfico principal
const barChartConfig = ref({
  chart: {
    type: 'bar',
    height: 350,
    toolbar: {
      show: false,
    },
    fontFamily: 'Helvetica, Arial, sans-serif',
    animations: {
      enabled: true,
      dynamicAnimation: {
        speed: 350
      }
    },
    events: {
      dataPointSelection: function(event, chartContext, config) {
        const apbName = config.w.globals.labels[config.dataPointIndex]
        const value = config.w.globals.series[0][config.dataPointIndex]
        
        // Filtrar los datos para obtener solo los convenios de la APB seleccionada
        const apbConvenios = originalData.value.filter(item => item.apb === apbName)
        
        // Preparar datos para el gráfico de convenios
        const conveniosData = apbConvenios.map(item => ({
          nombre: item.convenio,
          valor: Number(item.conteo)
        }))

        selectedAPB.value = {
          nombre: apbName,
          valor: value
        }
        selectedAPBData.value = conveniosData

        // Actualizar series del gráfico de convenios
        conveniosSeries.value = [{
          name: 'Capacitados por Convenio',
          data: conveniosData.map(item => item.valor)
        }]

        // Encontrar el valor máximo para configurar el eje X
        const maxValue = Math.max(...conveniosData.map(item => item.valor))

        // Actualizar configuración del gráfico de convenios
        conveniosChartConfig.value = {
          ...conveniosChartConfig.value,
          xaxis: {
            ...conveniosChartConfig.value.xaxis,
            categories: conveniosData.map(item => item.nombre),
            min: 0,
            max: maxValue,
            tickAmount: 2, // Forzar solo 2 valores: 0 y el máximo
            labels: {
              formatter: function(val) {
                return Math.round(val);
              }
            }
          }
        }

        isModalVisible.value = true
      }
    }
  },
  plotOptions: {
    bar: {
      horizontal: true,
      barHeight: '70%',
      borderRadius: 4,
      distributed: true,
      dataLabels: {
        position: 'bottom'
      }
    },
  },
  colors: ['#836af9', '#ffe802', '#ff8131', '#28dac6', '#4f5d70', '#299aff'],
  dataLabels: {
    enabled: true,
    textAnchor: 'start',
    formatter: function (val) {
      return Math.round(val);
    },
    style: {
      fontSize: '12px',
      fontFamily: 'Helvetica, Arial, sans-serif',
    },
    offsetX: 0
  },
  legend: {
    show: true,
    position: 'bottom',
    horizontalAlign: 'center',
    floating: false,
    fontSize: '12px',
    fontFamily: 'Helvetica, Arial, sans-serif',
    offsetY: 7,
    markers: {
      width: 10,
      height: 10,
      radius: 50
    },
    itemMargin: {
      horizontal: 10,
      vertical: 0
    },
    onItemHover: {
      highlightDataSeries: true
    },
    onItemClick: {
      toggleDataSeries: false
    }
  },
  states: {
    normal: {
      filter: {
        type: 'none'
      }
    },
    hover: {
      filter: {
        type: 'lighten',
        value: 0.1
      }
    },
    active: {
      allowMultipleDataPointsSelection: false,
      filter: {
        type: 'darken',
        value: 0.15
      }

    }
  },
  xaxis: {
    min: 0,
    labels: {
      formatter: function (val) {
        return Math.round(val);
      },
      style: {
        fontSize: '12px',
        fontFamily: 'Helvetica, Arial, sans-serif',
      }
    },
    axisBorder: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
  },
  yaxis: {
    labels: {
      show: true,
      style: {
        colors: '#909399',
        fontSize: '12px',
        fontFamily: 'Helvetica, Arial, sans-serif',
      },
    }
  },
  grid: {
    borderColor: '#f1f1f1',
    xaxis: {
      lines: {
        show: false,
      },
    },
    yaxis: {
      lines: {
        show: true,
      },
    },
    padding: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    },
  },
  tooltip: {
    enabled: true,
    shared: false,
    intersect: true,
    custom: function({ series, seriesIndex, dataPointIndex, w }) {
      const apbName = w.globals.labels[dataPointIndex];
      const value = series[seriesIndex][dataPointIndex];
      return '<div class="arrow_box" style="padding: 8px;">' +
        '<span style="font-weight: bold;">' + apbName + '</span><br/>' +
        Math.round(value) + ' registros' +
        '</div>';
    }
  },
});

// Agregar ref para mantener los datos originales
const originalData = ref([])

// Modificar la función de actualización de datos
const actualizarDatosAPB = (response) => {
  console.log('Respuesta completa de APB:', response);

  if (!response || !response.success || !response.data) {
    console.log('Respuesta inválida o sin datos APB');
    return;
  }

  // Guardar datos originales
  originalData.value = response.data
  console.log('Datos originales sin procesar:', originalData.value);

  // Agrupar por APB y sumar conteos
  const apbAgrupados = response.data.reduce((acc, item) => {
    console.log('Procesando item:', item);
    const apb = item.apb;
    if (!acc[apb]) {
      acc[apb] = 0;
    }
    acc[apb] += Number(item.conteo) || 0;
    return acc;
  }, {});

  console.log('Datos agrupados por APB:', apbAgrupados);

  // Convertir a arrays para el gráfico
  const apbNames = Object.keys(apbAgrupados);
  const apbCounts = Object.values(apbAgrupados);

  console.log('Nombres de APB:', apbNames);
  console.log('Conteos de APB:', apbCounts);

  // Actualizar series con los nuevos datos
  barSeries.value = [{
    name: 'Capacitados por APB',
    data: apbCounts
  }];

  console.log('Series actualizadas:', barSeries.value);

  // Actualizar configuración del gráfico de barras
  barChartConfig.value = {
    ...barChartConfig.value,
    series: barSeries.value,
    xaxis: {
      ...barChartConfig.value.xaxis,
      categories: apbNames
    }
  };
};

const vuetifyTheme = useTheme();

const chartConfig = ref({
  chart: {
    type: 'area',
    height: 400,
    toolbar: {
      show: false
    },
    animations: {
      enabled: true
    }
  },
  colors: ['#FF5252', '#FFC107', '#4CAF50'], // Rojo para pendiente, Amarillo para en progreso, Verde para culminado
  dataLabels: {
    enabled: false
  },
  stroke: {
    curve: 'smooth',
    width: 3
  },
  fill: {
    type: 'solid',
    opacity: 0.2
  },
  markers: {
    size: 4,
    hover: {
      size: 6
    }
  },
  xaxis: {
    type: 'category',
    categories: [],
    tickAmount: undefined,
    labels: {
      show: true,
      rotate: 0,
      style: {
        fontSize: '12px',
        fontFamily: 'Helvetica, Arial, sans-serif'
      }
    }
  },
  yaxis: {
    min: 0,
    max: 5,
    tickAmount: 5,
    forceNiceScale: true,
    labels: {
      formatter: function(val) {
        return Math.floor(val);
      }
    }
  },
  tooltip: {
    x: {
      show: true
    },
    y: {
      formatter: function(val) {
        return `${val} usuarios`;
      }
    }
  },
  legend: {
    position: 'top',
    horizontalAlign: 'left'
  },
  grid: {
    show: true,
    xaxis: {
      lines: {
        show: true
      }
    },
    yaxis: {
      lines: {
        show: true
      }
    },
    padding: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    }
  }
});

const series = ref([
  {
    name: 'Pendiente',
    data: []
  },
  {
    name: 'En progreso',
    data: []
  },
  {
    name: 'Culminado',
    data: []
  }
]);

// Configuración para el gráfico de dona
const expenseRationChartConfig = ref({
  chart: {
    type: 'donut',
    height: 410,
    toolbar: {
      show: false,
    }
  },
  colors: ['#836af9', '#ffe802', '#ff8131', '#28dac6', '#4f5d70', '#299aff'],
  plotOptions: {
    pie: {
      donut: {
        size: '70%',
        labels: {
          show: true,
          name: {
            show: true,
            fontSize: '14px',
            fontFamily: 'Helvetica, Arial, sans-serif',
            fontWeight: 600
          },
          value: {
            show: true,
            fontSize: '14px',
            fontFamily: 'Helvetica, Arial, sans-serif',
            formatter: function(val, opts) {
              const valor = valores[opts.dataPointIndex];
              const porcentaje = porcentajes[opts.dataPointIndex];
              return `${valor} (${porcentaje}%)`;
            }
          },
          total: {
            show: true,
            label: 'Total',
            fontSize: '16px',
            formatter: function() {
              return total + ' registros';
            }
          }
        }
      }
    }
  },
  legend: {
    position: 'bottom',
    horizontalAlign: 'center',
    fontSize: '13px',
    markers: {
      width: 10,
      height: 10,
      radius: 10
    },
    itemMargin: {
      horizontal: 8,
      vertical: 5
    },
    formatter: function(seriesName, opts) {
      // Limpiar el nombre eliminando el patrón " - número (%)"
      const cleanName = seriesName.split(' - ')[0];
      const valor = opts.w.globals.series[opts.seriesIndex];
      return [cleanName, ' - ', valor + ' registros'];
    }
  },
  labels: [],
  dataLabels: {
    enabled: false
  },
  responsive: [
    {
      breakpoint: 480,
      options: {
        chart: {
          height: 300
        },
        legend: {
          position: 'bottom',
          itemMargin: {
            horizontal: 5,
            vertical: 2
          },
          fontSize: '11px'
        },
        plotOptions: {
          pie: {
            donut: {
              labels: {
                show: true,
                name: {
                  fontSize: '14px'
                },
                value: {
                  fontSize: '12px'
                },
                total: {
                  fontSize: '14px'
                }
              }
            }
          }
        }
      }
    }
  ]
});

const donutSeries = ref([]);

const barSeries = ref([
  {
    name: 'Capacitados por APB',
    data: []
  }
]);

// Agregar estas variables ref
const selectedMotivo = ref(null);
const motivosItems = ref([]);

// Agregar esta función para obtener el color según el índice
const obtenerColorMotivo = (index) => {
  const colores = ['#836af9', '#ffe802', '#ff8131', '#28dac6', '#4f5d70', '#299aff'];
  return colores[index % colores.length];
};

// Modificar la función actualizarDatosMotivos para actualizar los items del select
const actualizarDatosMotivos = (response) => {
  if (!response || !response.success || !response.data) {
    console.error('Respuesta inválida o sin datos para motivos');
    return;
  }

  const data = response.data;
  
  if (Array.isArray(data) && data.length > 0) {
    // Extraer nombres y valores
    const nombres = data.map(item => item.name || 'Sin nombre');
    const valores = data.map(item => Number(item.count) || 0);

    // Actualizar items para el select
    motivosItems.value = nombres.map((nombre, index) => ({
      title: `${nombre.split(' - ')[0]} - ${valores[index]} registros`,
      value: index,
      index: index
    }));

    // Calcular el total para los porcentajes
    const total = valores.reduce((a, b) => a + b, 0);
    
    // Convertir los valores a porcentajes con un decimal
    const porcentajes = total > 0 ? 
      valores.map(valor => Number(((valor / total) * 100).toFixed(1))) : 
      valores.map(() => 0);

    // Actualizar la configuración del gráfico de dona
    expenseRationChartConfig.value = {
      ...expenseRationChartConfig.value,
      labels: nombres.map(n => n.split(' - ')[0]),
      legend: {
        show: false // Ocultar la leyenda original
      },
      chart: {
        events: {
          dataPointSelection: function(event, chartContext, config) {
            selectedMotivo.value = config.dataPointIndex;
          }
        }
      },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '14px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                fontWeight: 600
              },
              value: {
                show: true,
                fontSize: '14px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                formatter: function(val, opts) {
                  const valor = valores[opts.dataPointIndex];
                  const porcentaje = porcentajes[opts.dataPointIndex];
                  return `${valor} (${porcentaje}%)`;
                }
              },
              total: {
                show: true,
                label: 'Total',
                fontSize: '16px',
                formatter: function() {
                  return total + ' registros';
                }
              }
            }
          }
        }
      },
      states: {
        normal: {
          filter: {
            type: 'none'
          }
        },
        hover: {
          filter: {
            type: 'lighten',
            value: 0.1
          }
        },
        active: {
          filter: {
            type: 'darken',
            value: 0.35
          }
        }
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: function(val, opts) {
            const porcentaje = porcentajes[opts.dataPointIndex];
            return `${val} registros (${porcentaje}%)`;
          }
        }
      }
    };

    // Actualizar los datos de la serie
    donutSeries.value = valores;
  }
};

// Observar cambios en selectedMotivo para actualizar el gráfico
watch(selectedMotivo, (newValue) => {
  if (typeof newValue === 'number') {
    // Obtener la instancia del gráfico
    const chart = window.Apex._chartInstances?.[0]?.chart;
    if (chart) {
      // Deseleccionar todos los segmentos primero
      chart.toggleDataPointSelection(0, -1);
      // Seleccionar el segmento correspondiente
      chart.toggleDataPointSelection(0, newValue);
    }
  }
});
</script>

<style scoped>
/* Component styles go here */
.date-picker :deep(.v-field__input) {
  padding-top: 8px;
  padding-bottom: 8px;
}

/* Asegurar que las tarjetas tengan la misma altura en cada fila */
.h-100 {
  height: 100%;
}
</style>
  