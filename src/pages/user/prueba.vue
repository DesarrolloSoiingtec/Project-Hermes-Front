<template>
  <div v-if="isAuthenticated" class="prueba-container">
    <div class="header">
      <div class="header-content">
        <img src="https://www.clinicamedyser.com.co/wp-content/uploads/2022/02/clinica-medyser.png" alt="Medyser Logo" class="logo" />
        <div class="user-actions">
          <div class="timer-container">
            <VIcon icon="ri-time-line" class="mr-2" />
            <span class="timer-text">{{ formatTime(timer) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="content-container">
      <h1 class="title">{{ courseName }}</h1>

      <div class="description-text">
        Medyser IPS SAS como institución de salud siempre estamos a la vanguardia de darle cumplimiento de los deberes y derechos de los usuarios, por lo tanto para nosotros la prioridad es mantener el proceso educativo y fortalecer la comunicación asertiva que nos permite aumentar la satisfacción y el confort de los usuarios en los procesos de atención institucionales y asistenciales ya que cumplir con nuestra misión y visión es de gran importancia que nos permite un crecimiento y fidelización de los usuarios.
      </div>

      <div class="form-section">
        <div class="form-row">
          <label>Motivo de inasistencia <span class="required">*</span></label>
          <VCombobox
            v-model="motivo"
            :items="inasistenciaReasons.map(reason => reason.name)"
            placeholder="Seleccione un motivo"
            @update:model-value="handleReasonChange"
          />
        </div>
      </div>

      <div class="questions-section">
        <h2 class="section-title">Cuestionario</h2>
        
        <div v-for="(question, qIndex) in examData.examQuestions" :key="'q-' + question.id" class="question-item">
          <p class="question-text">{{ qIndex + 1 }}. {{ question.question }}</p>
          
          <!-- Si multiple_answer es true, mostrar opciones de respuesta -->
          <div v-if="question.multiple_answer" class="options-container">
            <div class="option-item" v-for="(answer, index) in getAnswersForQuestion(question.id)" :key="'q' + question.id + '-' + index">
              <input 
                type="radio" 
                :id="'q' + question.id + '-option' + (index+1)" 
                :name="'question' + question.id" 
                :value="answer.id" 
                v-model="answers['question' + question.id]"
              >
              <label :for="'q' + question.id + '-option' + (index+1)">
                {{ answer.answer }}
              </label>
            </div>
          </div>
          
          <!-- Si multiple_answer es false, mostrar campo de texto -->
          <div v-else class="text-answer-container">
            <textarea 
              v-model="answers['question' + question.id]" 
              :placeholder="'Escriba su respuesta aquí...'" 
              class="text-answer-input"
              rows="3"
            ></textarea>
          </div>
        </div>

        <!-- Alerta de error -->
      <VAlert 
        v-if="errorMessage" 
        type="error" 
        variant="tonal" 
        closable 
        class="mb-5" 
        @click:close="errorMessage = ''" 
      > 
        {{ errorMessage }} 
      </VAlert>
        
      </div>

      <div class="actions-section">
        
        <div class="buttons-container">
            <VBtn
            color="primary"
            class="iniciar-btn"
            @click="validateAndSubmit"
            >
            Finalizar
            <VIcon
                end
                icon="ri-checkbox-circle-line"
            />
            </VBtn>
        </div>
      </div>
    </div>
    
    <!-- Confirmation Modal -->
    <VDialog v-model="showConfirmModal" max-width="400" class="simple-dialog">
      <VCard class="confirmation-dialog">
        <div class="dialog-icon-container">
          <VIcon icon="ri-question-line" color="primary" size="x-large" class="dialog-icon" />
        </div>
        <VCardTitle class="dialog-title">Confirmación</VCardTitle>
        <VCardText class="dialog-text">
          ¿Está seguro que desea finalizar el cuestionario?
        </VCardText>
        <VCardActions class="dialog-actions">
          <VBtn color="error" variant="text" class="cancel-btn" @click="showConfirmModal = false">
            Cancelar
          </VBtn>
          <VBtn color="primary" variant="text" class="continue-btn" @click="confirmSubmit">
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
    
    <!-- Success Modal -->
    <VDialog v-model="showSuccessModal" max-width="400" persistent class="simple-dialog">
      <VCard class="confirmation-dialog">
        <div class="dialog-icon-container">
          <VIcon icon="ri-checkbox-circle-line" color="success" size="x-large" class="dialog-icon" />
        </div>
        <VCardTitle class="dialog-title">Confirmación</VCardTitle>
        <VCardText class="dialog-text">
          Has completado satisfactoriamente el curso. Tu certificación será emitida a la entidad junto a una copia que será enviado a tú correo electrónico.
        </VCardText>
        <VCardActions class="dialog-actions">
          <VBtn color="success" variant="text" class="success-btn" @click="finishProcess">
            Aceptar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
    
    <!-- Modal de tiempo agotado -->
    <VDialog v-model="showTimeoutModal" max-width="400" persistent class="simple-dialog">
      <VCard class="confirmation-dialog">
        <div class="dialog-icon-container">
          <VIcon icon="ri-time-line" color="error" size="x-large" class="dialog-icon" />
        </div>
        <VCardTitle class="dialog-title">Tiempo Agotado</VCardTitle>
        <VCardText class="dialog-text">
          Has alcanzado tu tiempo límite para completar el cuestionario.
        </VCardText>
        <VCardActions class="dialog-actions">
          <VBtn color="error" variant="text" class="success-btn" @click="redirectToDashboard">
            Aceptar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const isAuthenticated = ref(false)
const userData = ref({
  documentType: 'CC',
  documentNumber: '',
  name: ''
})

// Add timer variable
const timer = ref() // This value will be replaced with the one from localStorage
let timerInterval = null

// Format time function to display minutes:seconds
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

// Start timer function
const startTimer = () => {
  timerInterval = setInterval(() => {
    if (timer.value > 0) {
      timer.value--
    } else {
      clearInterval(timerInterval)
      showTimeoutModal.value = true // This will now work correctly
    }
  }, 1000)
}

// Clean up timer on component unmount
onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})

// Referencia para almacenar el ID del curso
const courseId = ref(null)
// Referencia para almacenar el nombre del curso
const courseName = ref('')

// Form fields
const motivo = ref('')
const answers = ref({})
// Array para almacenar las razones de inasistencia
const inasistenciaReasons = ref([])

// Datos del examen
const examData = ref({
  courseExam: {},
  examQuestions: [],
  examAnswers: []
})

// Modal states
const showConfirmModal = ref(false)
const showSuccessModal = ref(false)
const showTimeoutModal = ref(false) // Add this line to define the missing variable
// Variable para mensajes de error
const errorMessage = ref('')

// Función para manejar el intento de recarga/cierre
const handleBeforeUnload = (event) => {
  // Obtener los datos necesarios
  const invitadoData = localStorage.getItem('invitado');
  const cursoId = localStorage.getItem('CursoID');
  let userId = null, specialtyId = null, serviceId = null, medicalId = null;
  if (invitadoData) {
    try {
      const parsedData = JSON.parse(invitadoData);
      userId = parsedData.person && parsedData.person.id ? parsedData.person.id : null;
      if (parsedData.patient_training_course && Array.isArray(parsedData.patient_training_course) && parsedData.patient_training_course.length > 0) {
        const patientCourse = parsedData.patient_training_course[0];
        specialtyId = patientCourse.specialty_id || null;
        serviceId = patientCourse.service_id || null;
        medicalId = patientCourse.medical_id || null;
      }
    } catch (error) {
      // Ignorar
    }
  }
  if (!userId || !cursoId) return;

  // Convertir el tiempo a minutos sin decimales
  const tiempoActual = timer.value;
  const minutos = Math.floor(tiempoActual / 60);

  // Actualizar el localStorage
  if (invitadoData) {
    const parsedData = JSON.parse(invitadoData);
    if (parsedData.training_courses && Array.isArray(parsedData.training_courses)) {
      parsedData.training_courses = parsedData.training_courses.map(localCourse => {
        if (String(localCourse.id) === String(cursoId)) {
          return { ...localCourse, stopwatch: String(minutos) };
        }
        return localCourse;
      });
      localStorage.setItem('invitado', JSON.stringify(parsedData));
    }
  }

  // Enviar los datos usando sendBeacon
  const url = 'http://frontend-medyser.space/api/e2A1b3-C4d5E6-F7g8H9-I0j1K2-L3m4N5/update/timer';
  const data = {
    user_id: userId,
    course_id: cursoId,
    timer: tiempoActual,
    specialty_id: specialtyId,
    service_id: serviceId,
    medical_id: medicalId
  };
  navigator.sendBeacon(url, JSON.stringify(data));

  // Guardar el tiempo pendiente en localStorage
  localStorage.setItem('timer_pendiente', JSON.stringify({
    user_id: userId,
    course_id: cursoId,
    timer: tiempoActual,
    specialty_id: specialtyId,
    service_id: serviceId,
    medical_id: medicalId
  }));
};

onMounted(() => {
  // Obtener el ID del curso desde localStorage
  const storedCursoID = localStorage.getItem('CursoID')
  if (storedCursoID) {
    courseId.value = storedCursoID
    console.log('ID del curso recuperado desde localStorage:', courseId.value)
  }
  
  // También verificar si viene como parámetro de ruta
  if (route.query.courseId) {
    courseId.value = route.query.courseId
    console.log('ID del curso recibido por parámetro de URL:', courseId.value)
  }

  console.log('ID FINAL DEL CURSO SELECCIONADO:', courseId.value)

  // Verificar autenticación
  const invitadoData = localStorage.getItem('invitado')
  
  if (invitadoData) {
    isAuthenticated.value = true
    try {
      const parsedData = JSON.parse(invitadoData)
      userData.value = {
        documentType: parsedData.documentType || 'CC',
        documentNumber: parsedData.documentNumber || '',
        name: parsedData.name || 'USUARIO'
      }
      
      // Buscar el nombre del curso en los datos del usuario
      if (parsedData.training_courses && Array.isArray(parsedData.training_courses)) {
        // Buscar el curso por ID
        const foundCourse = parsedData.training_courses.find(course => course.id.toString() === courseId.value);
        if (foundCourse) {
          courseName.value = foundCourse.name || 'CAPACITACIÓN PEDAGÓGICA';
          console.log('Nombre del curso encontrado:', courseName.value);
          
          // Obtener el tiempo del cronómetro desde el curso encontrado
          if (foundCourse.stopwatch) {
            // Convertir de minutos a segundos
            timer.value = parseInt(foundCourse.stopwatch) * 60;
            console.log('Tiempo del cronómetro establecido a:', timer.value, 'segundos');
          }
        }
      }
      
      // Cargar las razones de inasistencia
      fetchInasistenciaReasons();
      
      // Realizar la petición GET para cargar los datos del curso
      fetchCourseData();
      
      // Iniciar el cronómetro
      startTimer();
      
      // Evitar retroceso
      window.history.pushState(null, '', window.location.href)
      const handlePopState = () => {
        window.history.pushState(null, '', window.location.href)
        sendBackAttemptTimer() // Llama a la función para enviar el timer
      }
      window.addEventListener('popstate', handlePopState)
      
    } catch (error) {
      console.error('Error al procesar datos del usuario:', error)
      router.push('/capacitacion-pedagogica')
    }
  } else {
    // Redirigir a la página de login si no hay datos
    router.push('/capacitacion-pedagogica')
  }

  // Limpieza al desmontar
  onUnmounted(() => {
    window.removeEventListener('popstate', handlePopState)
    window.removeEventListener('beforeunload', handleBeforeUnload)
  })

  window.addEventListener('beforeunload', handleBeforeUnload)

  const timerPendiente = localStorage.getItem('timer_pendiente');
  if (timerPendiente) {
    const data = JSON.parse(timerPendiente);
    // Aquí puedes hacer el POST normalmente usando $api
    $api('/e2A1b3-C4d5E6-F7g8H9-I0j1K2-L3m4N5/update/timer', {
      method: 'POST',
      body: data
    });
    localStorage.removeItem('timer_pendiente');
  }
})

// Nueva función para obtener los datos del curso mediante GET
const fetchCourseData = async () => {
  try {
    // Construir la URL para la petición GET
    const url = '/f3G4h5-I6j7K8-L9m0N1-O2p3Q4-R5s6T7/get/courses';
    
    // Añadir el ID del curso como parámetro si está disponible
    const urlWithParams = courseId.value ? `${url}?courseId=${courseId.value}` : url;
    
    console.log('Realizando petición GET a:', urlWithParams);
    
    // Realizar la petición GET
    const response = await $api(urlWithParams, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener datos del curso:', response);
        // Mostrar mensaje de error si está disponible el servicio de notificaciones
        if (typeof showError === 'function') {
          showError('Error al cargar los datos del curso. Por favor, intente nuevamente.');
        } else {
          alert('Error al cargar los datos del curso. Por favor, intente nuevamente.');
        }
      }
    });
    
    console.log('Respuesta del servidor:', response);
    
    // Procesar la respuesta y cargar los datos del examen
    if (response && response.data) {
      // Cargar los datos del examen con la respuesta del servidor
      loadExamData(response.data);
    } else {
      // Si no hay datos, cargar datos de ejemplo
      loadExamData(courseId.value);
    }
    
  } catch (error) {
    console.error('Error en la petición:', error);
    // Cargar datos de ejemplo en caso de error
    loadExamData(courseId.value);
  }
}

// Función para mezclar aleatoriamente un array (Fisher-Yates shuffle)
const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Modificar la función loadExamData para incluir el mezclado aleatorio
const loadExamData = (data) => {
  console.log('Cargando datos del examen:', data);
  
  // Si recibimos datos del servidor, usarlos directamente
  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    // Crear una copia profunda de los datos
    const examDataCopy = JSON.parse(JSON.stringify(data));
    
    // Mezclar las preguntas aleatoriamente
    if (examDataCopy.examQuestions && Array.isArray(examDataCopy.examQuestions)) {
      examDataCopy.examQuestions = shuffleArray(examDataCopy.examQuestions);
    }
    
    // Mezclar las respuestas para cada pregunta
    if (examDataCopy.examAnswers && Array.isArray(examDataCopy.examAnswers)) {
      // Crear un mapa de respuestas por pregunta
      const answersByQuestion = {};
      examDataCopy.examAnswers.forEach(answer => {
        if (!answersByQuestion[answer.exam_question_id]) {
          answersByQuestion[answer.exam_question_id] = [];
        }
        answersByQuestion[answer.exam_question_id].push(answer);
      });
      
      // Mezclar las respuestas para cada pregunta
      Object.keys(answersByQuestion).forEach(questionId => {
        answersByQuestion[questionId] = shuffleArray(answersByQuestion[questionId]);
      });
      
      // Actualizar el array de respuestas con las respuestas mezcladas
      examDataCopy.examAnswers = Object.values(answersByQuestion).flat();
    }
    
    examData.value = examDataCopy;
  } else {
    // Si no hay datos válidos o es solo el ID del curso, usar datos de ejemplo
    console.log('Usando datos de ejemplo para el curso ID:', courseId.value);
    examData.value = serverResponse.data;
  }
  
  // Inicializar el objeto de respuestas
  if (examData.value.examQuestions && Array.isArray(examData.value.examQuestions)) {
    examData.value.examQuestions.forEach(question => {
      answers.value[`question${question.id}`] = '';
    });
  }
}

// Modificar la función getAnswersForQuestion para usar el nuevo sistema de respuestas mezcladas
const getAnswersForQuestion = (questionId) => {
  return examData.value.examAnswers.filter(answer => answer.exam_question_id === questionId);
}

// Agregar una nueva variable para contar los intentos
const attemptCount = ref(0)

const validateAndSubmit = () => {
  // Incrementar el contador de intentos cada vez que el usuario intenta enviar
  attemptCount.value++
  console.log('Intento número:', attemptCount.value)
  
  // Validar que todas las preguntas estén respondidas
  const allQuestionsAnswered = examData.value.examQuestions.every(
    question => !!answers.value[`question${question.id}`]
  )
  
  if (!motivo.value || !allQuestionsAnswered) {
    // Reemplazar la alerta de JavaScript con el mensaje de error en VAlert
    errorMessage.value = 'Por favor complete todos los campos requeridos';
    return;
  }

  // Limpiar cualquier mensaje de error previo
  errorMessage.value = '';
  
  // Mostrar modal de confirmación
  showConfirmModal.value = true
}

const confirmSubmit = () => {
  // Cerrar modal de confirmación
  showConfirmModal.value = false
  
  // Verificar si todas las respuestas son correctas
  const allAnswersCorrect = checkAllAnswersCorrect();
  
  if (!allAnswersCorrect) {
    // Mostrar mensaje de error en la alerta de Vuetify en lugar de la alerta de JavaScript
    errorMessage.value = 'Hay una o más respuestas incorrectas. Por favor revise sus respuestas.';
    return;
  }
  
  // Obtener el ID del motivo seleccionado
  let motivoId = null;
  if (motivo.value && inasistenciaReasons.value.length > 0) {
    const selectedReason = inasistenciaReasons.value.find(reason => reason.name === motivo.value);
    if (selectedReason) {
      motivoId = selectedReason.id;
    }
  }
  
  // Obtener datos del usuario desde localStorage
  const invitadoData = localStorage.getItem('invitado');
  let userId = null;

  if (invitadoData) {
    try {
      const parsedData = JSON.parse(invitadoData);
      userId = parsedData.person && parsedData.person.id ? parsedData.person.id : null;
      console.log('ID del usuario obtenido:', userId);
    } catch (error) {
      console.error('Error al procesar datos del usuario:', error);
    }
  }
  
  // Realizar la petición POST
  sendCourseData(courseId.value, motivoId, userId);
  
  // Mostrar modal de éxito
  showSuccessModal.value = true
}

// Nueva función para enviar los datos del curso
// Modificar la función sendCourseData para incluir el contador de intentos
const sendCourseData = async (courseId, reasonId, userId) => {
  try {
    // Obtener datos adicionales del localStorage
    let specialtyId = null;
    let serviceId = null;
    let medicalId = null;
    
    const invitadoData = localStorage.getItem('invitado');
    if (invitadoData) {
      try {
        const parsedData = JSON.parse(invitadoData);
        console.log('Datos completos del invitado:', parsedData);
        
        // Obtener los datos de patient_training_course
        if (parsedData.patient_training_course && Array.isArray(parsedData.patient_training_course) && parsedData.patient_training_course.length > 0) {
          // Tomamos el primer elemento del array
          const patientCourse = parsedData.patient_training_course[0];
          
          // Obtener los IDs directamente del objeto patient_training_course
          specialtyId = patientCourse.specialty_id || null;
          serviceId = patientCourse.service_id || null;
          medicalId = patientCourse.medical_id || null;
          
          console.log('Datos encontrados en patient_training_course:', {
            courseId,
            specialtyId,
            serviceId,
            medicalId
          });
        }
      } catch (error) {
        console.error('Error al procesar datos adicionales:', error);
      }
    }
    
    console.log('Enviando datos del curso:', { 
      courseId, 
      reasonId, 
      userId, 
      attemptCount: attemptCount.value,
      specialtyId,
      serviceId,
      medicalId
    });
    
    const response = await $api('/f3G4h5-I6j7K8-L9m0N1-O2p3Q4-R5s6T7/course/answers', {
      method: 'POST',
      body: {
        course_id: courseId,
        reason_id: reasonId,
        user_id: userId,
        attempt_count: attemptCount.value,
        specialty_id: specialtyId,
        service_id: serviceId,
        medical_id: medicalId,
        answers: answers.value
      },
      onResponseError({ response }) {
        console.error('Error al enviar datos del curso:', response);
        errorMessage.value = 'Error al enviar los datos. Por favor intente nuevamente.';
      }
    });
    
    console.log('Respuesta del servidor:', response);
    
  } catch (error) {
    console.error('Error en la petición:', error);
    errorMessage.value = 'Error al enviar los datos. Por favor intente nuevamente.';
  }
}

// Nueva función para verificar si todas las respuestas seleccionadas son correctas
const checkAllAnswersCorrect = () => {
  console.log('Verificando respuestas:', answers.value);
  
  // Para cada pregunta en el examen
  for (const question of examData.value.examQuestions) {
    const questionId = question.id;
    const selectedAnswerId = parseInt(answers.value[`question${questionId}`]);
    
    console.log(`Pregunta ${questionId}: Respuesta seleccionada ID ${selectedAnswerId}`);
    
    // Si la pregunta es de opción múltiple
    if (question.multiple_answer) {
      // Buscar la respuesta seleccionada en el array de respuestas
      const selectedAnswer = examData.value.examAnswers.find(
        answer => answer.id === selectedAnswerId
      );
      
      console.log('Respuesta encontrada:', selectedAnswer);
      
      // Si la respuesta existe y no es correcta, retornar false
      if (selectedAnswer && !selectedAnswer.is_correct) {
        console.log(`La respuesta ${selectedAnswerId} no es correcta`);
        return false;
      }
    }
    // Para preguntas de texto, no verificamos si son correctas
    // ya que no tienen un valor "is_correct" definido
  }
  
  // Si todas las respuestas son correctas, retornar true
  console.log('Todas las respuestas son correctas');
  return true;
}

const finishProcess = () => {
  // Cerrar modal de éxito
  showSuccessModal.value = false
  
  // Eliminar el localStorage 'invitado' y 'CursoID'
  localStorage.removeItem('invitado')
  localStorage.removeItem('CursoID')
  console.log('Datos de usuario y curso eliminados del localStorage')
  
  // Redirigir a la página de capacitación pedagógica
  router.push('/capacitacion-pedagogica')
}

// Nueva función para obtener las razones de inasistencia
const fetchInasistenciaReasons = async () => {
  try {
    // URL para obtener las razones de inasistencia
    const url = '/f3G4h5-I6j7K8-L9m0N1-O2p3Q4-R5s6T7/get/reasons';
    
    console.log('Realizando petición GET para obtener razones de inasistencia');
    
    // Realizar la petición GET
    const response = await $api(url, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener razones de inasistencia:', response);
        // Cargar datos de ejemplo en caso de error
        loadDefaultReasons();
      }
    });
    
    console.log('Respuesta del servidor (razones):', response);
    
    // Verificar si la respuesta contiene datos en el formato correcto
    if (response && response.reasons && Array.isArray(response.reasons)) {
      inasistenciaReasons.value = response.reasons;
    } else {
      // Si no hay datos válidos, cargar datos de ejemplo
      loadDefaultReasons();
    }
    
  } catch (error) {
    console.error('Error en la petición de razones:', error);
    // Cargar datos de ejemplo en caso de error
    loadDefaultReasons();
  }
}

// Función para cargar razones de inasistencia por defecto en caso de error
const loadDefaultReasons = () => {
  inasistenciaReasons.value = [
    { id: '1', name: 'data not available' }
  ];
}

// Función para manejar el cambio de razón de inasistencia
const handleReasonChange = (value) => {
  console.log('Motivo seleccionado:', value);
  // Aquí puedes agregar lógica adicional si es necesario
  // Por ejemplo, buscar el ID correspondiente al nombre seleccionado
  if (value && inasistenciaReasons.value.length > 0) {
    const selectedReason = inasistenciaReasons.value.find(reason => reason.name === value);
    if (selectedReason) {
      console.log('ID del motivo seleccionado:', selectedReason.id);
      // Puedes almacenar el ID en otra variable si lo necesitas
      // motivoId.value = selectedReason.id;
    }
  }
}
// ... existing code ...
// Function to redirect to dashboard when timeout occurs
const redirectToDashboard = () => {
  // Close the modal
  showTimeoutModal.value = false
  
  // Redirect to the dashboard
  router.push('/dashboard-usuarios')
}

// Función para enviar el intento de retroceso con el tiempo actual
const sendBackAttemptTimer = async () => {
  try {
    // Obtener datos del usuario desde localStorage
    const invitadoData = localStorage.getItem('invitado');
    let userId = null;
    if (invitadoData) {
      try {
        const parsedData = JSON.parse(invitadoData);
        userId = parsedData.person && parsedData.person.id ? parsedData.person.id : null;
      } catch (error) {
        console.error('Error al procesar datos del usuario:', error);
      }
    }
    if (!userId) {
      console.error('No se pudo obtener el ID del usuario.');
      return;
    }
    // Obtener el id del curso desde localStorage
    const cursoId = localStorage.getItem('CursoID');
    if (!cursoId) {
      console.error('No se pudo obtener el ID del curso.');
      return;
    }
    // Obtener service_id, specialty_id y medical_id desde localStorage
    let specialtyId = null;
    let serviceId = null;
    let medicalId = null;
    if (invitadoData) {
      try {
        const parsedData = JSON.parse(invitadoData);
        if (parsedData.patient_training_course && Array.isArray(parsedData.patient_training_course) && parsedData.patient_training_course.length > 0) {
          const patientCourse = parsedData.patient_training_course[0];
          specialtyId = patientCourse.specialty_id || null;
          serviceId = patientCourse.service_id || null;
          medicalId = patientCourse.medical_id || null;
        }
      } catch (error) {
        console.error('Error al procesar datos del usuario para specialty/service/medical:', error);
      }
    }
    // Enviar la petición POST con los nuevos campos
    const tiempoActual = timer.value;
    const response = await $api('/e2A1b3-C4d5E6-F7g8H9-I0j1K2-L3m4N5/update/timer', {
      method: 'POST',
      body: {
        user_id: userId,
        course_id: cursoId,
        timer: tiempoActual,
        specialty_id: specialtyId,
        service_id: serviceId,
        medical_id: medicalId
      },
      onResponseError({ response }) {
        console.error('Error al enviar el tiempo del contador:', response);
      }
    });
    console.log('Respuesta del servidor (timer):', response);
    // Nueva lógica: actualizar el stopwatch del curso correspondiente en localStorage
    if (invitadoData) {
      const parsedData = JSON.parse(invitadoData);
      if (parsedData.training_courses && Array.isArray(parsedData.training_courses)) {
        // Convertir los segundos a minutos sin decimales
        const minutos = Math.floor(tiempoActual / 60);
        parsedData.training_courses = parsedData.training_courses.map(localCourse => {
          if (String(localCourse.id) === String(cursoId)) {
            console.log(`Actualizando stopwatch del curso ${localCourse.id}: ${localCourse.stopwatch} -> ${minutos}`);
            return { ...localCourse, stopwatch: String(minutos) };
          }
          return localCourse;
        });
        localStorage.setItem('invitado', JSON.stringify(parsedData));
      }
    }
  } catch (error) {
    console.error('Error en la petición de timer:', error);
  }
}
</script>

<style scoped>
/* Importación de la fuente Roboto desde Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');

/* Paleta de colores moderna */
:root {
  --primary-color: #2563eb;
  --primary-hover: #1d4ed8;
  --secondary-color: #1e293b;
  --background-color: #f8fafc;
  --card-background: #ffffff;
  --border-color: #e2e8f0;
  --text-color: #475569;
  --text-dark: #1e293b;
  --text-light: #94a3b8;
  --accent-color: #f59e0b;
  --danger-color: #ef4444;
  --success-color: #10b981;
  
  /* Variables para tipografías */
  --main-font: 'Roboto', sans-serif;
}

/* Contenedor global */
.prueba-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--background-color);
  font-family: var(--main-font);
  color: var(--text-color);
  line-height: 1.6;
}

/* Header - updated to solid color */
.header {
  background: #f7f7f9; /* Solid white background */
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 1rem 2rem;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  padding: 0 1rem;
}

.logo {
  height: 45px;
}

/* Contenedor principal - rediseñado sin tarjeta */
.content-container {
  max-width: 800px;
  width: 100%;
  margin: 2rem auto;
  padding: 2rem;
  background: transparent;
  position: relative;
}

/* Título */
.title {
  font-size: 2.2rem;
  text-align: center;
  margin-bottom: 2rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--primary-color);
  position: relative;
  padding-bottom: 1rem;
  font-family: var(--main-font);
  letter-spacing: 0.5px;
}

.title:after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 3px;
  background-color: var(--primary-color);
}

/* Información de usuario - removed background */
.user-info {
  margin-bottom: 2rem;
  text-align: center;
  padding: 1rem;
  border-radius: 8px;
}

.user-actions {
  display: flex;
  align-items: center;
  margin-left: auto; /* Esto empuja el contenido hacia la derecha */
}

.timer-container {
  display: flex;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.05);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 500;
}

.timer-text {
  font-family: var(--main-font);
  font-size: 1.1rem;
  color: var(--primary-color);
}

/* Texto descriptivo - removed background */
.description-text {
  margin-bottom: 2rem;
  line-height: 1.7;
  text-align: justify;
  color: var(--text-color);
  padding: 1.5rem;
  border-radius: 8px;
  font-family: var(--main-font);
  font-size: 1.05rem;
  letter-spacing: 0.2px;
}

/* Sección del formulario - removed background */
.form-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  border-radius: 8px;
}

.form-row {
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.form-row label {
  font-weight: 500;
  color: var(--text-dark);
  min-width: 180px;
  font-family: var(--main-font);
}

.required {
  color: var(--danger-color);
}

.form-select {
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 1rem;
  flex-grow: 1;
  transition: all 0.2s ease;
  background-color: #fff;
}

.form-select:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  outline: none;
}

/* Sección de preguntas - removed background */
.questions-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  border-radius: 8px;
}

.section-title {
  font-size: 1.5rem;
  color: var(--primary-color);
  margin-bottom: 1.5rem;
  font-weight: 600;
  border-bottom: 2px solid var(--border-color);
  padding-bottom: 0.5rem;
}

.question-item {
  margin-bottom: 2rem;
  padding: 1rem;
  background-color: transparent; /* Changed from #f8fafc to transparent */
  border-radius: 6px;
  border-left: 4px solid var(--primary-color);
}

.question-text {
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--text-dark);
  font-size: 1.1rem;
}

.options-container {
  padding-left: 1rem;
}

.option-item {
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  transition: all 0.2s ease;
}

.option-item:hover {
  transform: translateX(5px);
}

.option-item input[type="radio"] {
  margin-right: 0.75rem;
  cursor: pointer;
  accent-color: var(--primary-color);
  width: 18px;
  height: 18px;
}

.option-item label {
  cursor: pointer;
  font-size: 1rem;
}

/* Sección de acciones */
.actions-section {
  display: flex;
  justify-content: flex-end;
  margin-top: 2rem;
}

.buttons-container {
  display: flex;
  gap: 1rem;
}

/* Modal styles */
.simple-dialog .v-card {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.dialog-icon-container {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
}

.dialog-icon {
  font-size: 2.5rem;
  border-radius: 50%;
  padding: 0.5rem;
}

.dialog-title {
  text-align: center;
  font-size: 1.25rem;
  font-weight: 600;
  margin-top: 0.5rem;
  padding: 0;
}

.dialog-text {
  text-align: center;
  padding: 0.5rem 1.5rem 1.5rem;
  color: var(--text-color);
  font-size: 1rem;
}

.dialog-actions {
  display: flex;
  justify-content: center;
  padding: 0 1rem 1.5rem;
  gap: 1rem;
}

.iniciar-btn {
  padding: 0.5rem 2rem;
  font-size: 1rem;
  border-radius: 50px;
  font-weight: 500;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 4px rgba(37, 99, 235, 0.3);
  transition: all 0.2s ease;
  background-color: #0099af !important;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.iniciar-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(37, 99, 235, 0.4);
  background-color: var(--primary-hover) !important;
}

/* Responsividad */
@media (max-width: 768px) {
  .content-container {
    padding: 1rem;
    margin: 0.5rem;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
  
  .form-row {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .form-row label {
    margin-bottom: 0.5rem;
  }
  
  .form-select {
    width: 100%;
  }
  
  .title {
    font-size: 1.8rem;
  }
  
  .question-item {
    padding: 0.75rem;
  }
  
  /* Centrar botón en móviles */
  .actions-section {
    justify-content: center;
  }

  /* Fix for white space on the right */
  .prueba-container {
    width: 100%;
    overflow-x: hidden;
  }

  .header {
    padding: 1rem;
    width: 100%;
  }

  .description-text,
  .form-section,
  .questions-section {
    padding: 0.75rem;
  }
}

/* Reducción de espacios entre textos */
.description-text {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  text-align: justify;
  color: var(--text-color);
  padding: 1rem;
  border-radius: 8px;
}

.form-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border-radius: 8px;
}

.questions-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border-radius: 8px;
}

.question-item {
  margin-bottom: 1.5rem;
  padding: 0.75rem;
  background-color: transparent;
  border-radius: 6px;
  border-left: 4px solid var(--primary-color);
}

.section-title {
  font-size: 1.5rem;
  color: var(--primary-color);
  margin-bottom: 1rem;
  font-weight: 600;
  border-bottom: 2px solid var(--border-color);
  padding-bottom: 0.5rem;
}

/* Estilos para el contenedor de respuesta de texto */
.text-answer-container {
  margin-top: 1rem;
  width: 100%;
}

/* Estilos para el campo de texto */
.text-answer-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-family: var(--main-font);
  font-size: 1rem;
  color: var(--text-dark);
  background-color: #fff;
  resize: vertical;
  transition: border-color 0.3s ease;
}

.text-answer-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
}

.text-answer-input::placeholder {
  color: var(--text-light);
}
</style>
