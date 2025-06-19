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

    <!-- Nueva fila para la gráfica Polar Area -->
    <VRow>
      <VCol cols="12" md="6">
        <VCard>
          <VCardTitle class="d-flex align-center justify-space-between">
            <span>Capacitados por edad</span>
            <div class="d-flex align-center gap-2">
              <VBtn
                size="small"
                :color="mostrarTodas ? 'primary' : undefined"
                variant="tonal"
                @click="mostrarTodas = true; filtrarPorEdad()"
              >
                Por rango
              </VBtn>
              <VBtn
                size="small"
                :color="!mostrarTodas ? 'primary' : undefined"
                variant="tonal"
                @click="mostrarTodas = false; filtrarPorEdad()"
              >
                Por selección
              </VBtn>
            </div>
          </VCardTitle>
          <VCardText>
            <VRow>
              <VCol v-if="mostrarTodas" cols="12">
                <div class="d-flex align-center gap-2 mb-4">
                  <VTextField
                    v-model="edadMinima"
                    type="number"
                    label="Edad mínima"
                    min="0"
                    max="120"
                    density="compact"
                    hide-details
                    style="width: 100px"
                    @update:model-value="filtrarPorEdad"
                  ></VTextField>
                  <span>-</span>
                  <VTextField
                    v-model="edadMaxima"
                    type="number"
                    label="Edad máxima"
                    min="0"
                    max="120"
                    density="compact"
                    hide-details
                    style="width: 100px"
                    @update:model-value="filtrarPorEdad"
                  ></VTextField>
                </div>
              </VCol>
              <VCol v-else cols="12">
                <VSelect
                  v-model="edadesSeleccionadas"
                  :items="Object.keys(datosEdadCompletos || {})
            .sort((a, b) => parseInt(a) - parseInt(b))
            .map(edad => ({
              title: `${edad} años (${datosEdadCompletos[edad]} registros)`,
              value: edad
            }))"
                  label="Seleccionar edades específicas"
                  multiple
                  chips
                  closable-chips
                  density="comfortable"
                  class="mb-4"
                  @update:model-value="filtrarPorEdad"
                ></VSelect>
              </VCol>
              <VCol cols="12">
                <PolarAreaChart :chartData="polarAreaData" :chartOptions="polarAreaOptions" />
              </VCol>
            </VRow>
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


  <VDialog
    v-model="edadDialogVisible"
    max-width="600"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center">
        <span>Distribución por género: {{ edadSeleccionada }} años</span>
        <VBtn
          icon
          variant="text"
          @click="edadDialogVisible = false"
        >
          <VIcon>ri-close-line</VIcon>
        </VBtn>
      </VCardTitle>

      <VCardText>
        <VueApexCharts
          type="bar"
          height="300"
          :options="generoChartConfig"
          :series="generoSeries"
        />
      </VCardText>

      <VCardActions class="justify-end">
        <VBtn
          color="primary"
          @click="edadDialogVisible = false"
        >
          Cerrar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { computed, ref, onMounted, nextTick, watch } from 'vue';
import { useTheme } from 'vuetify';
import { getAreaChartSplineConfig, getDonutChartConfig, getBarChartConfig } from '@core/libs/apex-chart/apexCharConfig';
import VueApexCharts from 'vue3-apexcharts';
import { useRoute, useRouter } from 'vue-router';
// Agregar importación del gráfico polar area
import PolarAreaChart from '@core/libs/chartjs/components/PolarAreaChart.js';
import { getPolarChartConfig } from '@core/libs/chartjs/chartjsConfig.js';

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

// Primero, añade estas variables ref en la parte superior junto con las demás refs
const valores = ref([]);
const porcentajes = ref([]);
const total = ref(0);

// Paleta de colores definida
const PALETA_COLORES = [
  '#D82626', // Rojo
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
  cargarDatosEdad();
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
// const actualizarDatosMotivos = (response) => {
//   if (!response || !response.success || !response.data) {
//     console.error('Respuesta inválida o sin datos para motivos');
//     return;
//   }
//
//   const data = response.data;
//
//   if (Array.isArray(data) && data.length > 0) {
//     // Extraer nombres y valores
//     const nombres = data.map(item => item.name || 'Sin nombre');
//     const valores = data.map(item => Number(item.count) || 0);
//
//     // Actualizar items para el select
//     motivosItems.value = nombres.map((nombre, index) => ({
//       title: `${nombre.split(' - ')[0]} - ${valores[index]} registros`,
//       value: index,
//       index: index
//     }));
//
//     // Calcular el total para los porcentajes
//     const total = valores.reduce((a, b) => a + b, 0);
//
//     // Convertir los valores a porcentajes con un decimal
//     const porcentajes = total > 0 ?
//       valores.map(valor => Number(((valor / total) * 100).toFixed(1))) :
//       valores.map(() => 0);
//
//     // Actualizar la configuración del gráfico de dona
//     expenseRationChartConfig.value = {
//       ...expenseRationChartConfig.value,
//       labels: nombres.map(n => n.split(' - ')[0]),
//       legend: {
//         show: false // Ocultar la leyenda original
//       },
//       chart: {
//         events: {
//           dataPointSelection: function(event, chartContext, config) {
//             selectedMotivo.value = config.dataPointIndex;
//           }
//         }
//       },
//       plotOptions: {
//         pie: {
//           donut: {
//             size: '70%',
//             labels: {
//               show: true,
//               name: {
//                 show: true,
//                 fontSize: '14px',
//                 fontFamily: 'Helvetica, Arial, sans-serif',
//                 fontWeight: 600
//               },
//               value: {
//                 show: true,
//                 fontSize: '14px',
//                 fontFamily: 'Helvetica, Arial, sans-serif',
//                 formatter: function(val, opts) {
//                   const valor = valores[opts.dataPointIndex];
//                   const porcentaje = porcentajes[opts.dataPointIndex];
//                   return `${valor} (${porcentaje}%)`;
//                 }
//               },
//               total: {
//                 show: true,
//                 label: 'Total',
//                 fontSize: '16px',
//                 formatter: function() {
//                   return total + ' registros';
//                 }
//               }
//             }
//           }
//         }
//       },
//       states: {
//         normal: {
//           filter: {
//             type: 'none'
//           }
//         },
//         hover: {
//           filter: {
//             type: 'lighten',
//             value: 0.1
//           }
//         },
//         active: {
//           filter: {
//             type: 'darken',
//             value: 0.35
//           }
//         }
//       },
//       tooltip: {
//         enabled: true,
//         y: {
//           formatter: function(val, opts) {
//             const porcentaje = porcentajes[opts.dataPointIndex];
//             return `${val} registros (${porcentaje}%)`;
//           }
//         }
//       }
//     };
//
//     // Actualizar los datos de la serie
//     donutSeries.value = valores;
//   }
// };

const actualizarDatosMotivos = (response) => {
  if (!response || !response.success || !response.data) {
    console.error('Respuesta invÃ¡lida o sin datos para motivos');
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

    // Actualizar la configuraciÃ³n del grÃ¡fico de dona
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
                  // Acceder al nombre del segmento seleccionado
                  const index = opts.dataPointIndex;
                  const nombre = opts.w.globals.labels[index];
                  // Solo devolver el nombre sin valores ni porcentajes
                  return nombre;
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

// --- Configuración y datos para el gráfico Polar Area ---
const theme = useTheme();
const themeColors = theme.current.value;

const polarAreaData = ref({
  labels: ['África', 'Asia', 'Europa', 'América', 'Antártida', 'Australia'],
  datasets: [
    {
      label: 'Habilidades promedio',
      data: [20, 20, 20, 20, 15, 15],
      backgroundColor: [
        '#836af9', // África
        '#ffe802', // Asia
        '#ff8131', // Europa
        '#299aff', // América
        '#4f5d70', // Antártida
        '#28dac6', // Australia
      ],
      borderWidth: 1,
    },
  ],
});

// Modificar polarAreaOptions para añadir evento de clic
const polarAreaOptions = computed(() => {
  const config = getPolarChartConfig(themeColors);

  // Añadir evento de clic para mostrar detalles por género
  config.onClick = (_, elements) => {
    if (elements && elements.length > 0) {
      const index = elements[0].index;
      const edad = polarAreaData.value.labels[index].split(' ')[0]; // Extraer solo el número
      mostrarDetallesPorGenero(edad);
    }
  };

  return config;
});

// Función para mostrar detalles por género
const mostrarDetallesPorGenero = (edad) => {
  if (detallesEdadGenero.value && detallesEdadGenero.value[edad]) {
    edadSeleccionada.value = edad;

    // Actualizar datos del gráfico de barras
    generoSeries.value = [{
      name: 'Cantidad',
      data: [
        detallesEdadGenero.value[edad]['M'] || 0,
        detallesEdadGenero.value[edad]['F'] || 0,
        detallesEdadGenero.value[edad]['A'] || 0
      ]
    }];

    // Mostrar el diálogo
    edadDialogVisible.value = true;
  }
};

// Agregar refs para el diálogo de detalles por género
const edadDialogVisible = ref(false);
const edadSeleccionada = ref(null);
const detallesEdadGenero = ref({});
const generoChartConfig = ref({
  chart: {
    type: 'bar',
    height: 300,
    toolbar: {
      show: false
    }
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '50%',
      borderRadius: 4
    }
  },
  dataLabels: {
    enabled: true,
    formatter: function(val) {
      return Math.round(val);
    }
  },
  colors: ['#299aff', '#ff8131', '#28dac6'],
  xaxis: {
    categories: ['Masculino (M)', 'Femenino (F)', 'Ambos (A)']
  },
  yaxis: {
    min: 0,
    labels: {
      formatter: function(val) {
        return Math.round(val);
      }
    }
  },
  tooltip: {
    y: {
      formatter: function(val) {
        return Math.round(val);
      }
    }
  }
});

const generoSeries = ref([{
  name: 'Cantidad',
  data: [0, 0, 0]
}]);

const edadMinima = ref(0);
const edadMaxima = ref(120);
const datosEdadCompletos = ref(null);

const edadesSeleccionadas = ref([]);
const mostrarTodas = ref(true); // Para alternar entre mostrar todas o solo las seleccionadas


// Función modificada para filtrar por edades seleccionadas o por rango
const filtrarPorEdad = () => {
  // Validar valores del rango
  if (isNaN(parseInt(edadMinima.value))) edadMinima.value = 0
  if (isNaN(parseInt(edadMaxima.value))) edadMaxima.value = 120

  // Asegurar rango válido
  if (parseInt(edadMinima.value) > parseInt(edadMaxima.value)) {
    edadMaxima.value = edadMinima.value
  }

  // Si tenemos datos completos, actualizamos la gráfica
  if (datosEdadCompletos.value) {
    actualizarGraficaEdadFiltrada()
  }
}

// Función actualizada para filtrar por selección o por rango
const actualizarGraficaEdadFiltrada = () => {
  const datos = datosEdadCompletos.value
  let edadesOrdenadas = []
  let conteos = []

  // Si no mostrarTodas y hay edades seleccionadas, solo mostrar esas edades
  if (!mostrarTodas.value && edadesSeleccionadas.value.length > 0) {
    // Filtrar solo las edades seleccionadas
    edadesSeleccionadas.value.forEach(edad => {
      if (datos[edad]) {
        edadesOrdenadas.push(edad)
        conteos.push(datos[edad])
      }
    })
  } else {
    // Filtrar por rango de edad (comportamiento original)
    Object.keys(datos).forEach(edad => {
      const edadNum = parseInt(edad)
      if (edadNum >= parseInt(edadMinima.value) && edadNum <= parseInt(edadMaxima.value)) {
        edadesOrdenadas.push(edad)
        conteos.push(datos[edad])
      }
    })
  }

  // Ordenar las edades numéricamente
  const ordenPares = edadesOrdenadas.map((edad, idx) => ({ edad, conteo: conteos[idx] }))
    .sort((a, b) => parseInt(a.edad) - parseInt(b.edad))

  edadesOrdenadas = ordenPares.map(par => par.edad)
  conteos = ordenPares.map(par => par.conteo)

  // Actualizar gráfico con datos filtrados
  polarAreaData.value = {
    labels: edadesOrdenadas.map(edad => `${edad} años`),
    datasets: [
      {
        label: 'Capacitados por edad',
        data: conteos,
        backgroundColor: edadesOrdenadas.map((_, i) => {
          const coloresBase = [
            '#836af9', '#ffe802', '#ff8131', '#299aff', '#4f5d70', '#28dac6',
            '#D82626', '#D85126', '#D87B26', '#D8A626', '#B5D826', '#5FD826'
          ]
          return coloresBase[i % coloresBase.length]
        }),
        borderWidth: 1
      }
    ]
  }
}

// Modificar la función cargarDatosEdad para guardar información de género
const cargarDatosEdad = async () => {
  try {
    // Ajustar la fecha final sumándole un día
    const fechaFinAjustada = new Date(fechaFin.value);
    fechaFinAjustada.setDate(fechaFinAjustada.getDate() + 1);
    const fechaFinFormateada = formatearFecha(fechaFinAjustada);

    const response = await $api('bd2159e5-244e-466e-8a20-a1b1c941eecf/siau/age/grap', {
      method: 'GET',
      params: {
        fecha_inicio: fechaInicio.value,
        fecha_fin: fechaFinFormateada
      }
    });

    // Procesar la respuesta para contar por edad y género
    if (response && response.success && Array.isArray(response.data)) {
      const conteoPorEdad = {};
      const detallesPorEdad = {};

      // Agrupar y contar por edad y género
      response.data.forEach(item => {
        if (item.age !== undefined && item.age !== null) {
          const edad = item.age.toString();
          const genero = item.gender || 'No especificado';

          // Incrementar conteo general por edad
          conteoPorEdad[edad] = (conteoPorEdad[edad] || 0) + 1;

          // Inicializar el objeto de detalles si no existe
          if (!detallesPorEdad[edad]) {
            detallesPorEdad[edad] = {
              'M': 0,
              'F': 0,
              'A': 0,
              'No especificado': 0
            };
          }

          // Incrementar conteo por género
          detallesPorEdad[edad][genero] = (detallesPorEdad[edad][genero] || 0) + 1;
        }
      });

      // Guardar datos completos para filtrado posterior
      datosEdadCompletos.value = conteoPorEdad;
      detallesEdadGenero.value = detallesPorEdad;

      // Aplicar filtro inicial
      actualizarGraficaEdadFiltrada();

      console.log('Datos de edad procesados:', datosEdadCompletos.value);
      console.log('Detalles por edad y género:', detallesEdadGenero.value);
    } else {
      console.warn('No se recibieron datos válidos de edad');
    }

    return response;
  } catch (error) {
    console.error('Error al cargar datos de edades:', error);
    return null;
  }
}

</script>

<style scoped>
.date-picker :deep(.v-field__input) {
  padding-top: 8px;
  padding-bottom: 8px;
}

/* Asegurar que las tarjetas tengan la misma altura en cada fila */
.h-100 {
  height: 100%;
}
</style>
