import { createRouter, createMemoryHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import SandboxView from '../views/SandboxView.vue';
import ButtonDemo from '../views/ButtonDemo.vue';
import TransitionsDemoTarget from '../views/TransitionsDemoTarget.vue';
import TransitionsDemo from '../views/TransitionsDemo.vue';
import ActionSheetDemo from '../views/ActionSheetDemo.vue';
import DrawerDemo from '../views/DrawerDemo.vue';
import ReorderDemo from '../views/ReorderDemo.vue';
import PullToRefreshDemo from '../views/PullToRefreshDemo.vue';
import TypographyDemo from '../views/TypographyDemo.vue';
import FormsIndex from '../views/forms/FormsIndex.vue';
import TextFieldDemo from '../views/forms/TextFieldDemo.vue';
import TextAreaDemo from '../views/forms/TextAreaDemo.vue';
import ToggleSwitchDemo from '../views/forms/ToggleSwitchDemo.vue';
import RadioGroupDemo from '../views/forms/RadioGroupDemo.vue';
import SliderDemo from '../views/forms/SliderDemo.vue';
import PinInputDemo from '../views/forms/PinInputDemo.vue';
import FormExamples from '../views/forms/FormExamples.vue';
import FormsConfigDemo from '../views/forms/FormsConfigDemo.vue';
import PickerDemo from '../views/PickerDemo.vue';import DialogDemo from '../views/DialogDemo.vue';

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/sandbox',
      name: 'sandbox',
      component: SandboxView,
    },
    {
      path: '/button',
      name: 'button',
      component: ButtonDemo,
    },
    {
      path: '/transitions',
      name: 'transitions',
      component: TransitionsDemo,
    },
    {
      path: '/transitions/demo',
      name: 'transitions-demo',
      component: TransitionsDemoTarget,
    },
    {
      path: '/action-sheet',
      name: 'action-sheet',
      component: ActionSheetDemo,
    },
    {
      path: '/drawer',
      name: 'drawer',
      component: DrawerDemo,
    },
    {
      path: '/reorder',
      name: 'reorder',
      component: ReorderDemo,
    },
    {
      path: '/pull-to-refresh',
      name: 'pull-to-refresh',
      component: PullToRefreshDemo,
    },
    {
      path: '/typography',
      name: 'typography',
      component: TypographyDemo,
    },
    {
      path: '/forms',
      name: 'forms',
      component: FormsIndex,
    },
    {
      path: '/forms/text-field',
      name: 'forms-text-field',
      component: TextFieldDemo,
    },
    {
      path: '/forms/text-area',
      name: 'forms-text-area',
      component: TextAreaDemo,
    },
    {
      path: '/forms/toggle',
      name: 'forms-toggle',
      component: ToggleSwitchDemo,
    },
    {
      path: '/forms/radio',
      name: 'forms-radio',
      component: RadioGroupDemo,
    },
    {
      path: '/forms/slider',
      name: 'forms-slider',
      component: SliderDemo,
    },
    {
      path: '/forms/pin',
      name: 'forms-pin',
      component: PinInputDemo,
    },
    {
      path: '/forms/examples',
      name: 'forms-examples',
      component: FormExamples,
    },
    {
      path: '/forms/config',
      name: 'forms-config',
      component: FormsConfigDemo,
    },
    {
      path: '/pickers',
      name: 'pickers',
      component: PickerDemo,
    },
    {
      path: '/dialogs',
      name: 'dialogs',
      component: DialogDemo,
    },
  ],
});

export default router;
