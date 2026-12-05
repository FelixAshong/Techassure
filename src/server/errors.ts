export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (what = "Resource") => new AppError(404, "not_found", `${what} not found`);
export const badRequest = (message: string, details?: unknown) =>
  new AppError(400, "bad_request", message, details);
export const conflict = (message: string, details?: unknown) =>
  new AppError(409, "conflict", message, details);
export const unauthorized = () => new AppError(401, "unauthorized", "Please sign in to continue");
export const forbidden = () => new AppError(403, "forbidden", "You do not have access to this");
