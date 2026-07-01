/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0B7A75';
const tintColorDark = '#56C7BE';

export const Colors = {
  light: {
    text: '#1C1B19',
    background: '#F6F1EA',
    tint: tintColorLight,
    icon: '#5C6166',
    tabIconDefault: '#5C6166',
    tabIconSelected: tintColorLight,
    surface: '#FFFFFF',
    surfaceAlt: '#EFE5DA',
    border: '#E4D8CC',
    muted: '#6F6A64',
    success: '#1D9A6C',
    danger: '#D04B47',
    warning: '#C07A1B',
    highlight: '#E6F4F2',
  },
  dark: {
    text: '#ECE9E5',
    background: '#121110',
    tint: tintColorDark,
    icon: '#9FA3A7',
    tabIconDefault: '#9FA3A7',
    tabIconSelected: tintColorDark,
    surface: '#1A1917',
    surfaceAlt: '#23201C',
    border: '#2B2824',
    muted: '#A9A39B',
    success: '#2EB67D',
    danger: '#E16B66',
    warning: '#D8A354',
    highlight: '#1C2C2B',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});
