export const GUEST_KEY: string = import.meta.env.VITE_GUEST_KEY;

export function guestAssetUrl(file: string): string {
  return `${import.meta.env.VITE_GUEST_BASE_URL}${GUEST_KEY}/${file}`;
}
