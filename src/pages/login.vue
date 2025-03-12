<script setup>
import { useGenerateImageVariant } from '@/@core/composable/useGenerateImageVariant'
import AuthProvider from '@/views/pages/authentication/AuthProvider.vue'
import authV1LoginMaskDark from '@images/pages/auth-v1-login-mask-dark.png'
import authV1LoginMaskLight from '@images/pages/auth-v1-login-mask-light.png'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'

const form = ref({
  email: '',
  password: '',
  remember: false,
})

const error_exists = ref(null);
const success_exists = ref(null);
const userName = ref('');

const route = useRoute()
const router = useRouter()

// Propiedad computada para mostrar solo las dos primeras palabras
const displayUserName = computed(() => {
  if (!userName.value) return ''
  // Se divide el nombre por espacios, se toman las dos primeras palabras y se unen
  return userName.value.split(' ').slice(0, 2).join(' ')
})

const getIp = async () => {
  const res = await fetch('https://api.ipify.org?format=json');
  const data = await res.json();
  return data.ip;
}

definePage({
  meta: {
    layout: 'blank',
    unauthenticatedOnly: true,
  },
})

const login = async () => {
  try {
    error_exists.value = null;
    success_exists.value = null;

    const browser = navigator.userAgent;
    const ip = await getIp();

    const resp = await $api('/auth/login', {
      method: 'POST',
      body: 
        {
          email: form.value.email,
          password: form.value.password,
          browser,
          ip,  
        },
        onResponseError({response}){
          console.error(response._data.error);
          error_exists.value = response._data.error;
        },
    })

    localStorage.setItem('token',resp.access_token);
    localStorage.setItem('user',JSON.stringify(resp.User));
    success_exists.value = true;
    userName.value = resp.User.name;
    await nextTick(() => {
      // router.replace(route.query.to ? String(route.query.to) : '/')
      document.location.reload();
    })
  } catch (error) {
    console.error(error);
  }
}

const authV1ThemeLoginMask = useGenerateImageVariant(authV1LoginMaskLight, authV1LoginMaskDark)
const isPasswordVisible = ref(false)
</script>

<template>
  <div class="auth-wrapper d-flex align-center justify-center pa-4">
    <VCard
      class="auth-card pa-1 pa-sm-7"
      max-width="448"
    >
      <VCardItem class="justify-center pb-6">
        <VCardTitle>
          <RouterLink to="/">
            <div class="app-logo">
              <VNodeRenderer :nodes="themeConfig.app.logo" />
              <h1 class="app-logo-title">
                {{ themeConfig.app.title }}
              </h1>
            </div>
          </RouterLink>
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <h4 class="text-h4 mb-1">
          Welcome to <span class="text-capitalize">{{ themeConfig.app.title }}! 👋🏻</span>
        </h4>

        <p class="mb-0">
          Please sign-in to your account and start the adventure
        </p>
      </VCardText>

      <VCardText>
        <VForm @submit.prevent="login()">
          <VRow>
            <!-- email -->
            <VCol cols="12">
              <VTextField
                v-model="form.email"
                autofocus
                label="Email"
                type="email"
                placeholder="johndoe@email.com"
              />
            </VCol>

            <!-- password -->
            <VCol cols="12">
              <VTextField
                v-model="form.password"
                label="Password"
                placeholder="············"
                :type="isPasswordVisible ? 'text' : 'password'"
                :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
                @click:append-inner="isPasswordVisible = !isPasswordVisible"
              />

              <!-- success alert -->
              <VAlert v-if="success_exists"
                density="compact"
                color="success"
                variant="tonal"
                class="my-3"
              >
                Bienvenido: <strong>{{ displayUserName }}</strong>
              </VAlert>

              <!-- error alert -->
              <VAlert v-if="error_exists"
                density="compact"
                color="error"
                variant="tonal"
                class="my-3"
              >
                Error: <strong>{{ error_exists }}</strong>
              </VAlert>

              <!-- remember me checkbox -->
              <div class="d-flex align-center justify-space-between flex-wrap my-6">
                <VCheckbox
                  v-model="form.remember"
                  label="Remember me"
                />

                <a
                  class="text-primary"
                  href="#"
                >
                  Forgot Password?
                </a>
              </div>

              <!-- login button -->
              <VBtn
                block
                type="submit"
              >
                Login
              </VBtn>
            </VCol>

            <!-- create account -->
            <VCol
              cols="12"
              class="text-body-1 text-center"
            >
              <span class="d-inline-block">
                New on our platform?
              </span>
              <a
                class="text-primary ms-1 d-inline-block text-body-1"
                href="#"
              >
                Create an account
              </a>
            </VCol>

            <VCol
              cols="12"
              class="d-flex align-center"
            >
              <VDivider />
              <span class="mx-4 text-high-emphasis">or</span>
              <VDivider />
            </VCol>

            <!-- auth providers -->
            <VCol
              cols="12"
              class="text-center"
            >
              <AuthProvider />
            </VCol>
          </VRow>
        </VForm>
      </VCardText>
    </VCard>
    <VImg
      :src="authV1ThemeLoginMask"
      class="d-none d-md-block auth-footer-mask flip-in-rtl"
    />
  </div>
</template>

<style lang="scss">
@use "@core/scss/template/pages/page-auth.scss";
</style>
