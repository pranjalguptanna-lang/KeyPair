import { Router } from 'express';
import healthRouter from './health.js';
import authRouter from './auth.js';
import listingsRouter from './listings.js';
import flatmateRequestsRouter from './flatmateRequests.js';
import connectionsRouter from './connections.js';
import compatibilityRouter from './compatibility.js';
import reportsRouter from './reports.js';
import adminRouter from './admin.js';

const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/listings', listingsRouter);
apiRouter.use('/flatmate-requests', flatmateRequestsRouter);
apiRouter.use('/connections', connectionsRouter);
apiRouter.use('/compatibility', compatibilityRouter);
apiRouter.use('/reports', reportsRouter);
apiRouter.use('/admin', adminRouter);

export default apiRouter;
