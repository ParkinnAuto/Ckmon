export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();
  if (!query) return Response.json([]);

  const params = new URLSearchParams({ q: query });
  const type = searchParams.get("type");
  if (type) params.set("type", type);

  const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:5001";
  try {
    const response = await fetch(`${backendUrl}/pokemon?${params}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return Response.json([], { status: 502 });

    const data: { results: { name: string }[] } = await response.json();
    return Response.json(data.results.slice(0, 6).map(({ name }) => name));
  } catch {
    return Response.json([], { status: 502 });
  }
}
