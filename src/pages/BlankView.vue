<template>
  <div class="full-blank">
    <!-- Vista completamente en blanco -->
    <h1>Vista en Blanco</h1>
    <p>Esta vista no usa ningún layout de la plantilla</p>
  </div>
</template>

<script setup>
// Sin imports de componentes de la plantilla
</script>

<style scoped>
.full-blank {
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 20px;
  background: #ffffff;
  box-sizing: border-box;
}

h1 {
  margin: 0;
  color: #333;
}
</style>