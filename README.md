# iluvcoffee

A REST API for coffees, built step by step in the NestJS Fundamentals workshop: NestJS 12, PostgreSQL in Docker, Prisma 7, validation, Swagger docs and e2e tests.

## How this repo follows the course

The project sits at the root of the repo, the way it sits in your `iluvcoffee` folder. Each lesson that changes files has one commit named `Page NN: …`, where `NN` is the lesson number. To compare your code with the end of a lesson, open that commit, or check it out:

```bash
git log --oneline
git checkout <commit>
```

Lessons 01, 09 and 10 have no commit: lesson 01 only reads code, and the experiments of lessons 09 and 10 are undone before they end.

Lessons 18 and 19 are bonus lessons. Lesson 19 can be done straight after lesson 17, but in this repo it comes after lesson 18, so its test expects `flavors` as objects (the variant the lesson shows under "ถ้าคุณทำบทที่ 18 มาก่อน").

## Run the final project

You need Node.js 24 or later and Docker. The database listens on host port 5433.

1. Create `.env` with the connection string of the database.

   ```bash
   echo 'DATABASE_URL="postgresql://postgres:pass123@localhost:5433/postgres?schema=public"' > .env
   ```

2. Start the database, install the packages, then create the tables and generate Prisma Client.

   ```bash
   docker compose up -d
   npm install
   npx prisma db push
   npx prisma generate
   ```

3. Start the dev server.

   ```bash
   npm run start:dev
   ```

The API is at [http://localhost:3000/coffees](http://localhost:3000/coffees), and Swagger UI is at [http://localhost:3000/api](http://localhost:3000/api).

## Run the tests

```bash
npm test
npm run test:e2e
```

`npm run test:e2e` starts a separate PostgreSQL container on port 5434, runs the tests against it, and removes it afterwards.
