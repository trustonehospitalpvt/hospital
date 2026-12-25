import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import http from 'http';
import cookieParser from 'cookie-parser';
import config from './app/config';
import { databaseConnecting } from './app/config/database.config';
import notFound from './app/middlewares/notFound';
import globalErrorHandler from './app/middlewares/globalErrorhandler';
import router from './app/routes';

const app: Application = express();

// Capture raw body for Meta webhook HMAC signature verification (x-hub-signature-256)
app.use(
  express.json({
    limit: '10mb',
    verify: (req: Request, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);
app.use(express.urlencoded({ extended: true }));

const corsOptions = {
  origin: true,
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
  ],
  credentials: true,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
};

app.use(cors(corsOptions));
app.set('trust proxy', true);
app.use(cookieParser());

// Database connection middleware for serverless & traditional setups
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await databaseConnecting();
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/', (_req: Request, res: Response) => {
  res.send(config.wel_come_message);
});

// Primary API prefix matching firstfood convention
app.use('/api/v1', router);
// Legacy alias so existing Meta webhook & OAuth callback URLs keep working seamlessly
app.use('/api', router);

app.use(notFound);
app.use(globalErrorHandler);

if (process.env.VERCEL !== '1' && process.env.NODE_ENV !== 'production') {
  const server = http.createServer(app);
  server.listen(config.port, () => {
    console.log(`Server        :👉 http://localhost:${config.port}/`);
    console.log(`API v1        :👉 http://localhost:${config.port}/api/v1`);
  });
}

export default app;
