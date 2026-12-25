// Demos hosted on this site are stored as "/name/" and need the deploy base path;
// demos hosted elsewhere are full URLs.
export const demoHref = (url) =>
  url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;
