import { ErrorRequestHandler } from 'express';
import config from '../config';
import AppError from '../errors/AppError';
import { TErrorSources } from '../interface/error';

const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Something went wrong!';
  let errorSources: TErrorSources = [
    {
      path: '',
      message: 'Something went wrong',
    },
  ];

  if (err?.name === 'ValidationError') {
    statusCode = 400;
    message = err.message || 'Validation Error';
    errorSources = Object.values(err.errors || {}).map((val) => {
      const e = val as { path?: string; message?: string };
      return { path: e.path || '', message: e.message || 'Invalid value' };
    });
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID';
    errorSources = [{ path: err.path || '', message: err.message || 'Invalid ID' }];
  } else if (err?.code === 11000) {
    statusCode = 409;
    message = 'Duplicate entry';
    errorSources = [{ path: '', message: err.message || 'Duplicate key error' }];
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorSources = [{ path: '', message: err.message }];
  } else if (err instanceof Error) {
    message = err.message;
    errorSources = [{ path: '', message: err.message }];
  }

  return res.status(statusCode).json({
    ok: false,
    success: false,
    error: message,
    message,
    errorSources,
    stack: config.node_env === 'development' ? err?.stack : null,
  });
};

export default globalErrorHandler;
