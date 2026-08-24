import { ref } from 'vue'

export type TransitionDirection = 'left' | 'right' | 'up' | 'down' | 'fade' | 'none'

export interface TransitionConfig {
  direction: TransitionDirection
  duration?: number
}

const currentTransition = ref<TransitionConfig>({
  direction: 'none',
  duration: 400,
})

const isTransitioning = ref(false)

export function useNativeTransition() {
  const setDirection = (direction: TransitionDirection) => {
    currentTransition.value = { ...currentTransition.value, direction }
  }

  const setDuration = (duration: number) => {
    currentTransition.value = { ...currentTransition.value, duration }
  }

  const setTransition = (config: Partial<TransitionConfig>) => {
    currentTransition.value = { ...currentTransition.value, ...config }
  }

  return {
    currentTransition,
    isTransitioning,
    setDirection,
    setDuration,
    setTransition,
  }
}

export const nativeTransition = {
  get current() {
    return currentTransition.value
  },
  setDirection(direction: TransitionDirection) {
    currentTransition.value = { ...currentTransition.value, direction }
  },
  setDuration(duration: number) {
    currentTransition.value = { ...currentTransition.value, duration }
  },
}
