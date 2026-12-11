declare module '@/vendor/pidols-ds.js';
declare module '@/vendor/pidols-ds-factory.js' {
  const install: (react: unknown, target: Record<string, unknown>) => Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  export default install;
}
