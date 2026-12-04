export const MIN_PASSWORD_LENGTH = 10;

/** Returns why a new password is not acceptable, or an empty string if it is. */
export function passwordProblem(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH || !/[a-z]/i.test(password) || !/\d/.test(password)) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters, with letters and numbers.`;
  }
  return '';
}
