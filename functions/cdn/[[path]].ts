import { CloudflareEnv, ExecutionContextLike, handleEdgeRequest } from '../../workers/api';

/**
 * Cloudflare Pages Function entry point for /cdn/* R2 asset proxy routes.
 * Streams PDFs, WebP thumbnails, and line-art PNG/SVG files directly from
 * env.COLORING_BUCKET with Cloudflare Edge Cache + immutable 1-year Cache-Control headers.
 */
export const onRequest = async (context: {
  request: Request;
  env: CloudflareEnv;
  waitUntil?: ExecutionContextLike['waitUntil'];
}): Promise<Response> => {
  const ctx = typeof context.waitUntil === 'function' ? { waitUntil: context.waitUntil.bind(context) } : undefined;
  return handleEdgeRequest(context.request, context.env, ctx);
};
