import './styles/main.css'

import { createApp } from 'vue'

import { createAppRuntime } from '@app/runtime'

import App from './App.vue'

createApp(App).use(createAppRuntime().plugin).mount('#app')
