import express from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import errorHandler from './_middleware/error-handler';
import accountsController from './accounts/accounts.controller';
import swaggerDocs from './_helpers/swagger';
import db from './_helpers/db';

const app = express();

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cookieParser());

// Allow CORS from any origin with credentials
app.use(cors({ origin: (origin: any, callback: any) => callback(null, true), credentials: true }));

// Wait for DB initialization before handling requests
app.use(async (_req, res, next) => {
    try {
        if (db.ready) await db.ready;
        next();
    } catch (err) {
        console.error('DB not ready:', err);
        res.status(500).json({ message: 'Database not ready' });
    }
});

// API routes
app.use('/accounts', accountsController);

// Swagger API documentation route
app.use('/api-docs', swaggerDocs);

// Global error handler
app.use(errorHandler);

// Start server
const port = process.env.NODE_ENV === 'production' ? (process.env.PORT || 80) : 4000;
app.listen(port, () => console.log('Server listening on port ' + port));
