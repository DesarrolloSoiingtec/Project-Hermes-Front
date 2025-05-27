<template>
  <div>
    <!-- Primera gráfica (área) ocupa todo el ancho -->
    <VCard title="Índice de ejecución de capacitaciones" class="mb-6">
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
          <VCardText>
            <VueApexCharts
              type="donut"
              height="410"
              :options="expenseRationChartConfig"
              :series="donutSeries"
            />
          </VCardText>
        </VCard>
      </VCol>
      
      <!-- Gráfica de barras (50% en pantallas medianas y grandes) -->
      <VCol cols="12" md="6">
        <VCard title="Capacitados por APB" class="h-100">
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
  </div>
</template>
  
<script setup>
import { computed, ref } from 'vue';
import { useTheme } from 'vuetify';
import { getAreaChartSplineConfig, getDonutChartConfig, getBarChartConfig } from '@core/libs/apex-chart/apexCharConfig';
import VueApexCharts from 'vue3-apexcharts';

// Definir el permiso necesario para visualizar la página
definePage({
  meta: {
    permission: 'view_siau_report'
  }
});

const vuetifyTheme = useTheme();
const chartConfig = computed(() => {
  const config = getAreaChartSplineConfig(vuetifyTheme.current.value);
  return {
    ...config,
    colors: ['#4CAF50', '#FFC107', '#2196F3'], // Verde (habilitados), Amarillo (en progreso), Azul (completados)
    xaxis: {
      ...config.xaxis,
      categories: [
        '7/12', '8/12', '9/12', '10/12', '11/12', '12/12', '13/12', 
        '14/12', '15/12', '16/12', '17/12', '18/12', '19/12'
      ],
    },
    tooltip: {
      ...config.tooltip,
      y: {
        formatter: function(val) {
          return `${val} usuarios`;
        }
      }
    },
    legend: {
      ...config.legend,
      position: 'top',
    }
  };
});

const series = [
  {
    name: 'Habilitados',
    data: [
      100,
      120,
      90,
      170,
      130,
      160,
      140,
      240,
      220,
      180,
      270,
      280,
      375,
    ],
  },
  {
    name: 'En progreso',
    data: [
      60,
      80,
      70,
      110,
      80,
      100,
      90,
      180,
      160,
      140,
      200,
      220,
      275,
    ],
  },
  {
    name: 'Completados',
    data: [
      20,
      40,
      30,
      70,
      40,
      60,
      50,
      140,
      120,
      100,
      140,
      180,
      220,
    ],
  },
];

// Configuración para el gráfico de dona con colores profesionales
const expenseRationChartConfig = computed(() => {
  const config = getDonutChartConfig(vuetifyTheme.current.value);
  return {
    ...config,
    colors: ['#4CAF50', '#2196F3', '#FFC107', '#9C27B0'],
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '22px',
              fontFamily: 'Helvetica, Arial, sans-serif',
              fontWeight: 600,
            },
            value: {
              show: true,
              fontSize: '16px',
              fontFamily: 'Helvetica, Arial, sans-serif',
              formatter: function (val) {
                return val + '%';
              }
            },
            total: {
              show: true,
              label: 'Total',
              formatter: function (w) {
                return w.globals.seriesTotals.reduce((a, b) => a + b, 0) + '%';
              }
            }
          }
        }
      }
    },
    legend: {
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '14px',
      markers: {
        width: 12,
        height: 12,
        radius: 12
      },
      itemMargin: {
        horizontal: 10,
        vertical: 8
      }
    },
    labels: ['Motivo A', 'Motivo B', 'Motivo C', 'Motivo D'],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 300
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ]
  };
});

const donutSeries = [
  85,
  16,
  50,
  50,
];

// Configuración para el gráfico de barras horizontales
const selectedDate = ref('2025-04-08');

const barChartConfig = computed(() => {
  const config = getBarChartConfig(vuetifyTheme.current.value);
  return {
    ...config,
    chart: {
      ...config.chart,
      type: 'bar',
      toolbar: {
        show: false,
      },
      fontFamily: 'Helvetica, Arial, sans-serif',
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '40%',
        borderRadius: 4,
        distributed: false,
      },
    },
    colors: ['#2196f3'],
    dataLabels: {
      enabled: false,
    },
    xaxis: {
      categories: ['Sura EPS', 'Nueva EPS', 'Sanitas EPS', 'Compensar EPS', 'Salud Total EPS', 'Famisanar EPS', 'Coosalud EPS'],
      labels: {
        formatter: function (val) {
          return val;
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
        style: {
          colors: '#909399',
          fontSize: '12px',
          fontFamily: 'Helvetica, Arial, sans-serif',
        },
      },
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
        left: 10
      },
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return `${val} usuarios`;
        },
      },
      style: {
        fontSize: '12px',
        fontFamily: 'Helvetica, Arial, sans-serif',
      },
    },
  };
});

const barSeries = [
  {
    name: 'Capacitados por APB',
    data: [650, 320, 450, 580, 220, 520, 180],
  },
];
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
  