import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'native/{index,button,icon,badge,confirm,dialog,drawer,kbd,layout,loading,menu,note-card,popover,text-field,theme,title-bar}.tsx',
  ],
  format: ['esm'],
  dts: { compilerOptions: { ignoreDeprecations: '6.0' } },
  splitting: true,
  clean: true,
  external: ['react', 'react/jsx-runtime', 'react-native', 'react-native-svg'],
  outDir: 'dist-native',
  target: 'es2022',
  tsconfig: 'tsconfig.native.json',
});
