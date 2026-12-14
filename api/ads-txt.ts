export function resolveAdsTxtResponse(rawPublisherId?: string): {
  status: number;
  body: string;
} {
  const candidate = (
    rawPublisherId ??
    process.env.ADSENSE_PUBLISHER_ID ??
    process.env.VITE_ADSENSE_PUBLISHER_ID ??
    ''
  ).trim();

  if (/^ca-pub-\d{10,20}$/.test(candidate)) {
    const pubId = candidate.replace(/^ca-/, '');
    return {
      status: 200,
      body: `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`,
    };
  }

  return {
    status: 404,
    body: '# ads.txt is inactive until AdSense is approved and ADSENSE_PUBLISHER_ID / VITE_ADSENSE_PUBLISHER_ID is configured.\n',
  };
}

export default function handler(_req: any, res: any) {
  const result = resolveAdsTxtResponse();
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(result.status).send(result.body);
}
