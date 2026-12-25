// Search suggestions for the page. Browsers cannot call Google's suggestion
// endpoint from another site, so this Vercel function calls it for them. The
// endpoint is unofficial: if it changes, suggestions stop and search still works.
const GOOGLE_SUGGEST_URL = 'https://suggestqueries.google.com/complete/search';
const MAX_LENGTH = 100;

function reply(results, status = 200, cacheSeconds = 0) {
  return Response.json(
    { results },
    {
      status,
      headers: {
        'Cache-Control': cacheSeconds
          ? `public, max-age=0, s-maxage=${cacheSeconds}`
          : 'no-store',
      },
    },
  );
}

export async function GET(request) {
  const search = new URL(request.url).searchParams.get('search')?.trim();
  if (!search || search.length > MAX_LENGTH) {
    return reply([], 400);
  }

  const url = new URL(GOOGLE_SUGGEST_URL);
  url.search = new URLSearchParams({
    client: 'firefox',
    ie: 'utf-8',
    oe: 'utf-8',
    q: search,
  }).toString();

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) {
      console.error(`Google suggestions failed: HTTP ${response.status}`);
      return reply([], 502);
    }
    // The body is ["search term", ["suggestion", ...], ...].
    const [, suggestions] = await response.json();
    return reply(suggestions, 200, 3600);
  } catch (error) {
    // Log the error's name only: a parse error message can quote the response,
    // which includes the search text.
    console.error(`Google suggestions failed: ${error.name}`);
    return reply([], 502);
  }
}
