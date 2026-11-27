function bufToHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function creerSel(): Promise<string> {
  return bufToHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
}

export async function hasherPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bufToHex(digest);
}

export async function verifierPin(pin: string, salt: string, hash: string): Promise<boolean> {
  const h = await hasherPin(pin, salt);
  return h === hash;
}

export function pinValideFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
