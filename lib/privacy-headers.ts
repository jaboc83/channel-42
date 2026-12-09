export const publicContentSecurityPolicy =
  "connect-src 'self'; img-src 'self' data:; font-src 'self'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'self'";

export function protectPublicResponse(response: Response): Response {
  const secured = new Response(response.body, response);
  secured.headers.set("Content-Security-Policy", publicContentSecurityPolicy);
  secured.headers.set("Referrer-Policy", "no-referrer");
  secured.headers.set("X-Content-Type-Options", "nosniff");
  return secured;
}
