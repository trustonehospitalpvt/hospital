import { Request, Response } from 'express';
import httpStatus from 'http-status';

const notFound = (_req: Request, res: Response) => {
  return res.status(httpStatus.NOT_FOUND).json({
    ok: false,
    success: false,
    error: 'API Not Found !!',
    message: 'API Not Found !!',
  });
};

export default notFound;
