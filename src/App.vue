<script setup>
import { darkTheme, NConfigProvider, NMessageProvider, NDialogProvider } from 'naive-ui'

// Map our design tokens onto Naive UI so its inputs/modals match the system.
const themeOverrides = {
  common: {
    primaryColor: '#7C6CFF',
    primaryColorHover: '#9B8FFF',
    primaryColorPressed: '#6A5AF0',
    borderRadius: '10px',
    fontFamily: "'Inter', system-ui, sans-serif",
    bodyColor: '#0E1014',
    cardColor: '#15181F',
    modalColor: '#15181F',
    popoverColor: '#1C2029',
    borderColor: '#2A2F3C',
    textColorBase: '#E7E9EE',
  },
  Card: { color: '#15181F', borderColor: '#21252F' },
  Input: { color: '#0E1014', colorFocus: '#0E1014', border: '1px solid #2A2F3C' },
}
</script>

<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>
