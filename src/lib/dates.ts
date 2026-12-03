/** YYYY-MM-DD in the server's local timezone (set TZ=Asia/Kolkata in production). */
export function localDate(date = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
