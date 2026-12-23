/** Static export: each route becomes one .html file at the site root (funds -> funds.html). */
export default {
  output: "export",
  devIndicators: false,
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
};
