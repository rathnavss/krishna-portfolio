export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== "GET") return response;

    const pageUrl = new URL(request.url);
    pageUrl.pathname = "/404.html";
    const page = await env.ASSETS.fetch(new Request(pageUrl, { method: "GET" }));
    const headers = new Headers(page.headers);
    headers.set("X-Robots-Tag", "noindex");
    return new Response(page.body, { status: 404, headers });
  },
};
