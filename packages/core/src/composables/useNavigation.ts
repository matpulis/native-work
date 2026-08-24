import { computed } from 'vue';
import { useRouter, type LocationQueryRaw, type RouteParamsRaw } from 'vue-router';
import { nativeTransition, type TransitionDirection } from './useNativeTransition';

export interface NavigationOptions {
  params?: RouteParamsRaw;
  query?: LocationQueryRaw;
  direction?: TransitionDirection;
}

let historyStack: string[] = [];

export function useNavigation() {
  const router = useRouter();

  const canGoBack = computed(() => historyStack.length > 1);

  const to = (name: string, optionsOrDirection?: NavigationOptions | TransitionDirection) => {
    const options = typeof optionsOrDirection === 'string'
      ? { direction: optionsOrDirection }
      : optionsOrDirection ?? {};

    const direction = options.direction ?? 'right';
    nativeTransition.setDirection(direction);
    historyStack.push(name);

    return router.push({
      name,
      params: options.params,
      query: options.query,
    });
  };

  const back = (direction?: TransitionDirection) => {
    if (historyStack.length > 1) {
      const backDirection = direction ?? getOppositeDirection(nativeTransition.current.direction);
      nativeTransition.setDirection(backDirection);
      historyStack.pop();
      router.back();
    }
  };

  const presentScreen = (name: string, options?: Omit<NavigationOptions, 'direction'>) => {
    nativeTransition.setDirection('down');
    historyStack.push(name);
    return router.push({
      name,
      params: options?.params,
      query: options?.query,
    });
  };

  const dismissScreen = () => {
    if (historyStack.length > 1) {
      nativeTransition.setDirection('up');
      historyStack.pop();
      router.back();
    }
  };

  const reset = (name: string = 'home') => {
    historyStack = [];
    nativeTransition.setDirection('fade');
    return router.replace({ name });
  };

  const replace = (name: string, direction: TransitionDirection = 'fade') => {
    nativeTransition.setDirection(direction);
    if (historyStack.length > 0) {
      historyStack[historyStack.length - 1] = name;
    } else {
      historyStack.push(name);
    }
    return router.replace({ name });
  };

  return {
    to,
    back,
    presentScreen,
    dismissScreen,
    reset,
    replace,
    canGoBack,
  };
}

function getOppositeDirection(direction: TransitionDirection): TransitionDirection {
  const opposites: Record<TransitionDirection, TransitionDirection> = {
    left: 'right',
    right: 'left',
    up: 'down',
    down: 'up',
    fade: 'fade',
    none: 'none',
  };
  return opposites[direction];
}
