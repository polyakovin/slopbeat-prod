// During local development the module URL has no release query.
const version = new URL(import.meta.url).search;
export const asset = file => './assets/' + file + version;
