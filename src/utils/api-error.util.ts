import { isApiError } from "~/api/core/api-base";

/** The sentence to show for a failed call: the first validation issue, else the API's message */
export function errorMessage(e: unknown): string {
  if (!isApiError(e)) return "Something went wrong.";
  if (e.code === "VALIDATION_ERROR" && e.details?.length) return e.details[0].issue;
  return e.message;
}

export function errorCode(e: unknown): string | undefined {
  return isApiError(e) ? e.code : undefined;
}
