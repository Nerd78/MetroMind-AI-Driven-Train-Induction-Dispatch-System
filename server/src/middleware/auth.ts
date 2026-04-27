import { NextFunction, Request, Response } from 'express';

export function authStub(req: Request, _res: Response, next: NextFunction) {
  (req as any).user = { id: 'dev-user', role: 'admin' };
  next();
}

export function requireRole(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}


