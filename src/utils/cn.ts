/**
 * Lightweight class name concatenation utility (zero external dependencies).
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}
