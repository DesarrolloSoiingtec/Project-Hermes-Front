<template>
    <VCard class="h-100">
      <VCardText class="d-flex justify-center align-center" style="min-height: 400px">
        <div class="text-h2 text-grey-darken-1">Coming Soon...</div>
      </VCardText>
    </VCard>
  </template>
  
  <script setup>
  // Definir el permiso necesario para visualizar la página
  definePage({
    meta: {
      permission: 'view_siau_report'
    }
  });
  </script>`