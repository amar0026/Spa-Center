export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const errorMessage = (e: unknown, fallback = 'Something went wrong. Please try again') =>
  e instanceof Error && e.message ? e.message : fallback;
