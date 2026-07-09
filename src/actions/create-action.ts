export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export function actionSuccess<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function actionError(
  error: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult<never> {
  return { success: false, error, fieldErrors };
}

export async function safeAction<T>(
  handler: () => Promise<T>,
  fallbackMessage = "An unexpected error occurred",
): Promise<ActionResult<T>> {
  try {
    const data = await handler();
    return actionSuccess(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : fallbackMessage;
    return actionError(message);
  }
}
