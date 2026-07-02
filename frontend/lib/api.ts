const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function verifyPAN(
  apiKey: string,
  opts: { panNumber?: string; name?: string; image?: File }
) {
  const form = new FormData();
  if (opts.panNumber) form.append("pan_number", opts.panNumber);
  if (opts.name) form.append("name", opts.name);
  if (opts.image) form.append("image", opts.image);

  const res = await fetch(`${BASE}/verify/pan`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: form,
  });
  return res.json();
}

export async function verifyGST(
  apiKey: string,
  opts: { gstin?: string; businessName?: string; image?: File }
) {
  const form = new FormData();
  if (opts.gstin) form.append("gstin", opts.gstin);
  if (opts.businessName) form.append("business_name", opts.businessName);
  if (opts.image) form.append("image", opts.image);

  const res = await fetch(`${BASE}/verify/gst`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: form,
  });
  return res.json();
}

export async function fetchLogs(
  adminSecret: string,
  params?: { type?: string; verdict?: string; limit?: number; offset?: number }
) {
  const qs = new URLSearchParams();
  if (params?.type) qs.set("type", params.type);
  if (params?.verdict) qs.set("verdict", params.verdict);
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.offset) qs.set("offset", String(params.offset));

  const res = await fetch(`${BASE}/logs?${qs.toString()}`, {
    headers: { "X-Admin-Secret": adminSecret },
  });
  return res.json();
}

export async function fetchStats(adminSecret: string) {
  const res = await fetch(`${BASE}/logs/stats`, {
    headers: { "X-Admin-Secret": adminSecret },
  });
  return res.json();
}

export async function fetchKeys(adminSecret: string) {
  const res = await fetch(`${BASE}/keys`, {
    headers: { "X-Admin-Secret": adminSecret },
  });
  return res.json();
}

export async function createKey(
  adminSecret: string,
  data: { client_name: string; calls_limit: number; notes: string }
) {
  const res = await fetch(`${BASE}/keys/`, {
    method: "POST",
    headers: {
      "X-Admin-Secret": adminSecret,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deactivateKey(adminSecret: string, keyId: string) {
  const res = await fetch(`${BASE}/keys/${keyId}/deactivate`, {
    method: "PATCH",
    headers: { "X-Admin-Secret": adminSecret },
  });
  return res.json();
}
