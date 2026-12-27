import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();


const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    CLIENT_URL: z.string().default('http://localhost:5173'),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    GROQ_API_KEY: z.string().optional().default(''),
    GROQ_MODEL: z.string().default('openai/gpt-oss-20b'),
    REDIS_URL: z.string().default('redis://localhost:6379'),
    MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),
    MAX_FILES_PER_UPLOAD: z.coerce.number().int().positive().default(1),
  })
  .superRefine((value, ctx) => {
    if (value.NODE_ENV === 'production' && !value.GROQ_API_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['GROQ_API_KEY'],
        message: 'GROQ_API_KEY is required in production',
      });
    }

    if (value.NODE_ENV === 'production' && value.CLIENT_URL.includes('localhost')) {
      ctx.addIssue({
        code: 'custom',
        path: ['CLIENT_URL'],
        message: 'Production CLIENT_URL must not use localhost',
      });
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  // Logger is not available yet (it depends on env), so use console here.
  console.error(`\nInvalid environment configuration:\n${problems}\n`);
  console.error('Copy backend/.env.example to backend/.env and fill in the values.\n');
  process.exit(1);
}

export const env = {
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  clientOrigins: parsed.data.CLIENT_URL.split(',').map((s) => s.trim()).filter(Boolean),
};
