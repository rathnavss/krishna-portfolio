// Pulse is a static progressive web app. The worker serves the built files.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
