// Redirect public aliases before static asset routing. Keep local development local.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const alias = url.hostname === 'www.andrewlandry.com' || url.hostname.endsWith('.workers.dev');
    if (alias || (url.hostname === 'andrewlandry.com' && url.protocol === 'http:')) {
      url.protocol = 'https:';
      url.hostname = 'andrewlandry.com';
      url.port = '';
      return Response.redirect(url.href, 308);
    }
    return env.ASSETS.fetch(request);
  },
};
