export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: "student" | "admin";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
