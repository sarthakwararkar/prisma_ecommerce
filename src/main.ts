import express from "express"
import type { Express } from "express"
import { PORT } from "./secrets.js"
import rootRouter from "./routes/index.js"
import { PrismaClient } from "../generated/prisma/client.js"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import { errorMiddleware } from "./middleware/error.js"
import { signupSchema } from "./schema/users.js"

const app: Express = express()

app.use(express.json())



app.use('/api', rootRouter);
app.use(errorMiddleware)

// Prisma 7 MySQL adapter
const dbUrl = new URL(process.env.DATABASE_URL!)

const adapter = new PrismaMariaDb({
    host: dbUrl.hostname,
    port: Number(dbUrl.port || 3306),
    user: decodeURIComponent(dbUrl.username),
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.slice(1),
    connectionLimit: 5
})

export const Prismaclient = new PrismaClient({
    adapter,
    log: ['query']
})

app.listen(PORT, () => {
    console.log('working')
})