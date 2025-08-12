import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
dotenv.config();
import authRoute from './routes/authRoute.js';

const app = express();
const port = process.env.PORT || 8000;


app.use(cors({
    origin: process.env.FRONTEND_URL,
}))
app.use(express.json());
app.use('/auth', authRoute);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});