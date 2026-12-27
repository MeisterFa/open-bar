/// <reference types="vite/client" />
declare const __REPO__: string
declare module 'virtual:cocktails' {
  const list: import('./types.ts').Cocktail[]
  export default list
}
