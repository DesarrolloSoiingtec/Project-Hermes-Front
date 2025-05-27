<template>
  <div class="h-100 d-flex align-center justify-space-between text-medium-emphasis">
    <!-- 👉 Footer: left content -->
    <div class="d-flex align-center text-base">
      {{ new Date().getFullYear() }},
      Powered by <a
        href="https://laraveltesting.site/"
        target="_blank"
        rel="noopener noreferrer"
        class="text-primary ms-1"
      >Soiingtec</a>
      <span class="ms-2">| <span class="text-caption">alpha v3.0.0</span></span>
    </div>
    <!-- 👉 Footer: right content -->
    <span class="d-md-flex gap-x-4 text-primary d-none">
     
      <a
        href="https://laraveltesting.site/"
        target="noopener noreferrer"
      >Support</a>
    </span>
  </div>
</template>
