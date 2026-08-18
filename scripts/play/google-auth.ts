import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

type ServiceAccount = {
  client_email: string;
  private_key: string;
};

function b64url(data: Buffer | string): string {
  const buf = typeof data === 'string' ? Buffer.from(data) : data;
  return buf.toString('base64url');
}

export async function playAccessToken(keyFile: string): Promise<{ token: string; email: string }> {
  const sa = JSON.parse(readFileSync(keyFile, 'utf8')) as ServiceAccount;
  if (!sa.client_email || !sa.private_key) {
    throw new Error('play-service-account.json is missing client_email or private_key');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const assertion = `${header}.${claim}.${b64url(signer.sign(sa.private_key))}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  const text = await res.text();
  let json: { access_token?: string; error?: string; error_description?: string };
  try {
    json = JSON.parse(text) as typeof json;
  } catch {
    throw new Error(
      `Play auth returned ${res.status} HTML/text, not JSON. Check network access to oauth2.googleapis.com.\n${text.slice(0, 180)}`,
    );
  }
  if (!res.ok || !json.access_token) {
    throw new Error(`Play auth failed: ${json.error_description ?? json.error ?? res.status}`);
  }
  return { token: json.access_token, email: sa.client_email };
}
