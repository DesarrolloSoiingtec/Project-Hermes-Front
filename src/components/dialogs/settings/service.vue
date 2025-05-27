<template>
  <v-card>
    <v-card-title class="text-h5">
      Service Settings
    </v-card-title>

    <v-card-text>
      <v-container>
        <v-row>
          <v-col cols="12">
            <v-text-field
              v-model="formData.name"
              label="Service Name"
              required
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-textarea
              v-model="formData.description"
              label="Description"
              rows="3"
            ></v-textarea>
          </v-col>
        </v-row>
      </v-container>
    </v-card-text>

    <v-card-actions>
      <v-spacer></v-spacer>
      <v-btn
        color="blue-darken-1"
        variant="text"
        @click="closeDialog"
      >
        Cancel
      </v-btn>
      <v-btn
        color="blue-darken-1"
        variant="text"
        @click="saveChanges"
      >
        Save
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { ref, reactive, defineEmits } from 'vue'

const emit = defineEmits(['close'])

const formData = reactive({
  name: '',
  description: ''
})

const closeDialog = () => {
  emit('close')
}

const saveChanges = () => {
  // Handle save logic here
  emit('close')
}
</script>

<style scoped>
.v-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.v-card-title {
  background-color: #f5f5f5;
  padding: 16px;
}

.v-card-actions {
  padding: 16px;
}
</style>
