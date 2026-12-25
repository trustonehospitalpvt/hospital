export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'staff';
  tenantId?: string;
  permissions?: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
      rawBody?: string;
    }
  }
}

export {};
