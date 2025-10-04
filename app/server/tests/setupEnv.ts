import path from 'path';
import { config as loadEnv } from 'dotenv';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env.local';
loadEnv({ path: path.resolve(__dirname, '..', envFile) });
