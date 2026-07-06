# Practical Report: Docker, Container Orchestration, and CI/CD Integration

## Title Page

**Course:** Cloud Computing  
**Practical Topic:** Docker, Container Orchestration, and CI/CD Integration on a Personal Computer  
**Application Name:** High School Management System  
**Student Name:** [Insert your name]  
**NIM:** [Insert your NIM]  
**Class:** [Insert your class]  
**Academic Year:** [Insert academic year]  
**Repository Link:** https://github.com/Richmiz/High-School-Management-System  
**Failed Pipeline Link:** [Insert failed GitHub Actions workflow link]  
**Successful Pipeline Link:** [Insert successful GitHub Actions workflow link]  
**Video Demonstration Link:** [Insert video link]  
**Online Application Link:** Optional / Not required  

---

## Chapter 1: Introduction

### 1.1 Background

Cloud computing allows applications to be packaged, deployed, and managed in a consistent environment. In modern software development, three important technologies support this process: Docker, container orchestration, and CI/CD automation.

Docker is used to package an application and its runtime dependencies into an image. This image can then be executed as a container, making the application easier to run consistently across different computers. Instead of installing every dependency manually on each machine, the developer defines the environment once inside a Dockerfile.

Container orchestration is the process of managing one or more containers as a coordinated system. In this practical assignment, Docker Compose is used as a simple local orchestration tool. Docker Compose allows the application service and database service to be defined in one `docker-compose.yml` file and started together using one command.

CI/CD, or Continuous Integration and Continuous Delivery, automates the testing and build process. In this project, GitHub Actions is used to run automated tests and build the Docker image whenever changes are pushed to the GitHub repository. This helps ensure that code changes do not break the application before they are accepted.

This practical assignment integrates these technologies using a High School Management System application. The application is containerized with Docker, orchestrated locally with Docker Compose, tested using an automated test, and connected to a GitHub Actions workflow.

### 1.2 Objectives

The objectives of this practical assignment are:

1. To verify that Docker and Docker Compose are installed and working on a personal computer.
2. To build a Docker image for a real web application.
3. To run the application as a Docker container.
4. To manage the application and database using Docker Compose.
5. To add an automated test as a quality gate.
6. To create a GitHub Actions workflow that runs tests and builds the Docker image.
7. To demonstrate both a failed and successful CI pipeline.
8. To explain the relationship between Docker, container orchestration, and CI/CD.

### 1.3 Relationship Between Docker, Orchestration, and CI/CD

Docker, orchestration, and CI/CD are related parts of a deployment workflow. Docker packages the application into an image. Docker Compose orchestrates the application image together with supporting services such as PostgreSQL. GitHub Actions automates the process of testing the application and building the image after code is pushed to GitHub.

In this project, Docker answers the question: "How do we package and run the application consistently?" Docker Compose answers: "How do we run the application and database together?" GitHub Actions answers: "How do we automatically verify that the project still works after every change?"

**[INSERT FIGURE 1: Screenshot of `docker --version`, `docker compose version`, and `docker run hello-world` output in terminal.]**

---

## Chapter 2: Application Description

### 2.1 Application Name and Function

The application used in this practical assignment is the **High School Management System**. It is a web-based school management application built for managing school data and activities. The system includes dashboards and management features for school-related entities such as students, teachers, parents, classes, subjects, lessons, attendance, exams, assignments, results, events, announcements, and finance records.

The application is suitable for this assignment because it is a real full-stack web application with a backend, database, user interface, and several application routes. It is complex enough to demonstrate Docker and Docker Compose, but the practical focus remains on integration rather than application feature development.

### 2.2 Technology Stack

The main technologies used in the application are:

| Layer | Technology |
|---|---|
| Frontend and Backend Framework | Next.js 14 |
| Programming Language | TypeScript |
| UI Styling | Tailwind CSS |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | Clerk |
| Image Upload Support | Cloudinary |
| Charts and Calendar | Recharts, React Big Calendar |
| Containerization | Docker |
| Local Orchestration | Docker Compose |
| CI Pipeline | GitHub Actions |

### 2.3 Project Structure

The main project structure is:

```text
High-School-Management-System/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   └── cloud-computing-practical-report.md
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── public/
├── src/
│   ├── app/
│   ├── components/
│   └── lib/
├── tests/
│   └── health.test.cjs
├── .dockerignore
├── .npmrc
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
└── README.md
```

The `src/` folder contains the Next.js application source code. The `prisma/` folder contains the database schema and migrations. The `tests/` folder contains the automated health check test. The Docker-related files are `Dockerfile`, `.dockerignore`, and `docker-compose.yml`. The GitHub Actions workflow is located in `.github/workflows/ci.yml`.

**[INSERT FIGURE 2: Screenshot of the project folder structure in VS Code or terminal.]**

---

## Chapter 3: Docker Implementation

### 3.1 Docker Installation and Verification

Docker Desktop was used as the Docker environment on the personal computer. Docker installation was verified using the following commands:

```bash
docker --version
docker compose version
docker run hello-world
```

The `docker --version` command verifies that Docker is installed. The `docker compose version` command verifies that Docker Compose is available. The `docker run hello-world` command verifies that Docker can pull and run a test container successfully.

**[INSERT FIGURE 3: Screenshot showing Docker version and Docker Compose version.]**

**[INSERT FIGURE 4: Screenshot showing successful `docker run hello-world` output.]**

### 3.2 Dockerfile Explanation

The application is containerized using a multi-stage Dockerfile. The Dockerfile uses `node:20-bookworm-slim` as the base image. It installs the required system packages, installs Node.js dependencies, generates the Prisma client, builds the Next.js application, and prepares the production runtime image.

The Dockerfile contains three main stages:

1. **Base stage:** Defines the working directory and installs required system packages such as OpenSSL and CA certificates.
2. **Dependencies stage:** Installs Node.js dependencies using `npm ci`.
3. **Builder stage:** Copies the application source code, generates Prisma Client, and runs `npm run build`.
4. **Runner stage:** Copies the built application and runs it using `npm start`.

The important Dockerfile commands include:

```dockerfile
FROM node:20-bookworm-slim AS base
WORKDIR /app
```

This sets the Node.js base image and the working directory inside the container.

```dockerfile
COPY package*.json ./
COPY .npmrc ./
RUN npm ci
```

This copies dependency files and installs dependencies in a reproducible way.

```dockerfile
RUN npx prisma generate
RUN npm run build
```

These commands generate Prisma Client and build the Next.js application.

```dockerfile
EXPOSE 3000
CMD ["npm", "start"]
```

These commands define the application port inside the container and start the production server.

### 3.3 Docker Image Build

The Docker image was built using the following command:

```bash
docker build -t school-management-system:v1 .
```

The `-t` option gives the image a name and tag. In this case, the image name is `school-management-system` and the version tag is `v1`. The dot at the end means Docker uses the current project folder as the build context.

After the build process completed, the image was verified using:

```bash
docker images
```

The image `school-management-system:v1` appeared in the local Docker image list.

**[INSERT FIGURE 5: Screenshot of successful `docker build -t school-management-system:v1 .` output.]**

**[INSERT FIGURE 6: Screenshot of `docker images` showing `school-management-system:v1`.]**

### 3.4 Running the Application Container

The application can be run manually using Docker with a command similar to:

```bash
docker run -d --name school_app_manual -p 8080:3000 school-management-system:v1
```

The `-d` option runs the container in detached mode. The `--name` option gives the container a readable name. The `-p 8080:3000` option maps port `3000` inside the container to port `8080` on the host computer.

After the container starts, the health endpoint can be tested using:

```bash
curl.exe http://localhost:8080/api/health
```

The expected response is:

```json
{"status":"healthy","service":"school-management-system"}
```

**[INSERT FIGURE 7: Screenshot of `docker ps` showing the running application container.]**

**[INSERT FIGURE 8: Screenshot of `curl.exe http://localhost:8080/api/health` returning the healthy JSON response.]**

---

## Chapter 4: Docker Compose Implementation

### 4.1 Purpose of Docker Compose

Docker Compose is used to manage multiple related services using one configuration file. In this project, Docker Compose manages two services:

1. `app`: the Next.js school management application.
2. `postgres`: the PostgreSQL database.

This represents simple local orchestration because both services can be created, started, stopped, and inspected using Compose commands.

### 4.2 Compose Service Definition

The `docker-compose.yml` file defines the database service as follows:

```yaml
postgres:
  image: postgres:15
  container_name: school_postgres
  environment:
    POSTGRES_USER: school_user
    POSTGRES_PASSWORD: school_password
    POSTGRES_DB: school
  ports:
    - "5433:5432"
  volumes:
    - postgres_data:/var/lib/postgresql/data
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U school_user -d school"]
    interval: 10s
    timeout: 5s
    retries: 5
```

The database uses the official `postgres:15` image. The host port is mapped to `5433` because another PostgreSQL container was already using port `5432` on the local computer. Inside the Docker network, PostgreSQL still runs on port `5432`.

The application service is defined as:

```yaml
app:
  image: school-management-system:v1
  build: .
  container_name: school_app
  ports:
    - "8080:3000"
  environment:
    DATABASE_URL: postgresql://school_user:school_password@postgres:5432/school?schema=public
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: ${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:-pk_test_placeholder}
    CLERK_SECRET_KEY: ${CLERK_SECRET_KEY:-sk_test_placeholder}
    NODE_ENV: production
  depends_on:
    postgres:
      condition: service_healthy
  command: sh -c "npx prisma migrate deploy && npm start"
```

The application connects to the database using the internal Compose service name `postgres`. This is important because inside a Docker network, containers communicate using service names rather than `localhost`.

### 4.3 Running Services with Compose

The application and database were started using:

```bash
docker compose up -d
```

The `-d` option runs the services in detached mode. Docker Compose created the project network, created a persistent volume for PostgreSQL, started the database, waited for the database health check, and then started the application container.

The running services were verified using:

```bash
docker compose ps
```

The expected services are:

| Service | Container Name | Port Mapping |
|---|---|---|
| app | school_app | 8080:3000 |
| postgres | school_postgres | 5433:5432 |

The application health endpoint was verified using:

```bash
curl.exe http://localhost:8080/api/health
```

The response confirmed that the application was running:

```json
{"status":"healthy","service":"school-management-system"}
```

Application logs can be viewed using:

```bash
docker compose logs app
```

The logs showed that Prisma migrations were applied and the Next.js server started successfully.

To stop the services:

```bash
docker compose down
```

**[INSERT FIGURE 9: Screenshot of `docker compose up -d` showing services created and started.]**

**[INSERT FIGURE 10: Screenshot of `docker compose ps` showing `school_app` and `school_postgres` running.]**

**[INSERT FIGURE 11: Screenshot of `docker compose logs app` showing migrations applied and Next.js ready.]**

---

## Chapter 5: CI/CD Implementation

### 5.1 Automated Testing

An automated test was added to satisfy the quality gate requirement. The test is located at:

```text
tests/health.test.cjs
```

The test checks the shared health status used by the application health endpoint. The expected status is `healthy`, and the expected service name is `school-management-system`.

The test can be executed locally using:

```bash
npm test
```

The test script is defined in `package.json`:

```json
"test": "node --test tests/**/*.test.cjs"
```

This uses the built-in Node.js test runner, so no additional testing framework is required.

**[INSERT FIGURE 12: Screenshot of `npm test` showing one passing test.]**

### 5.2 GitHub Actions Workflow

The CI pipeline is defined in:

```text
.github/workflows/ci.yml
```

The workflow runs on push and pull request events to the `main` branch. The job uses an Ubuntu runner and performs the following steps:

1. Checkout the source code.
2. Set up Node.js 20.
3. Install dependencies using `npm ci`.
4. Run automated tests using `npm test`.
5. Build the Docker image using `docker build`.

The workflow file contains:

```yaml
name: CI Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test-and-build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run automated tests
        run: npm test

      - name: Build Docker image
        run: docker build -t school-management-system:${{ github.sha }} .
```

This workflow demonstrates CI/CD because the testing and Docker build process are automated by GitHub Actions.

**[INSERT FIGURE 13: Screenshot of `.github/workflows/ci.yml` in the repository.]**

### 5.3 Pipeline Failure and Success Simulation

The assignment requires proof that the pipeline can fail and then succeed after a fix. This demonstrates the role of CI as a quality gate.

To create a controlled failed pipeline, the automated test can be intentionally changed so that it expects the wrong value. For example, changing the expected health status from `healthy` to `broken` will cause the test to fail.

Example failing change:

```js
assert.equal(healthStatus.status, "broken");
```

After committing and pushing this change, GitHub Actions should fail during the `Run automated tests` step. The failed workflow link should be copied into the submission form and report.

After that, the test is fixed by restoring the correct expected value:

```js
assert.equal(healthStatus.status, "healthy");
```

After committing and pushing the fix, GitHub Actions should pass. The successful workflow link should also be copied into the submission form and report.

Important note: if GitHub Actions fails with the message "The job was not started because your account is locked due to a billing issue," that failure is caused by GitHub account billing status, not by the project code. It should not be used as the controlled failed pipeline evidence. The controlled failure should come from a test failure or code error.

**[INSERT FIGURE 14: Screenshot of the intentionally failed GitHub Actions run showing the failing test step.]**

**[INSERT FIGURE 15: Screenshot of the successful GitHub Actions run after fixing the test.]**

---

## Chapter 6: Conclusion

### 6.1 Results

This practical assignment successfully integrated Docker, Docker Compose, automated testing, and GitHub Actions into the High School Management System project.

Docker was used to package the Next.js application into an image named `school-management-system:v1`. Docker Compose was used to orchestrate the application container and PostgreSQL database container. The application was exposed through host port `8080`, while PostgreSQL was exposed through host port `5433` to avoid conflict with another local PostgreSQL container.

The application health endpoint was created at:

```text
http://localhost:8080/api/health
```

The endpoint returned:

```json
{"status":"healthy","service":"school-management-system"}
```

An automated test was added using the Node.js built-in test runner. GitHub Actions was configured to install dependencies, run the automated test, and build the Docker image.

### 6.2 Problems and Solutions

Several issues were encountered during the practical work:

| Problem | Cause | Solution |
|---|---|---|
| `localhost:8080` could not be accessed | The project containers were not running | Started the services with `docker compose up -d` |
| PostgreSQL port conflict | Another container was already using host port `5432` | Changed PostgreSQL host mapping to `5433:5432` |
| Docker build failed during dependency installation | Peer dependency conflict in npm packages | Added `.npmrc` with `legacy-peer-deps=true` |
| Docker build failed due to missing Google Fonts access | `next/font/google` needed network access during build | Replaced external Google font usage with system font class |
| Docker build failed due to missing runtime variables | Next.js and Prisma needed environment values during build | Added safe placeholder build-time environment variables |
| Health endpoint returned server error | Clerk middleware intercepted `/api/health` | Excluded `/api/health` from authentication middleware |
| GitHub Actions did not start | GitHub account locked due to billing issue | Resolve GitHub account billing status and rerun the workflow |

### 6.3 Benefits of Automation

The use of Docker and CI/CD provides several benefits:

1. The application can run consistently across different computers.
2. The database and application can be started together using Docker Compose.
3. Automated testing provides an early warning when a change breaks expected behavior.
4. GitHub Actions documents the testing and build process through workflow logs.
5. The project becomes easier to demonstrate, reproduce, and submit.

### 6.4 Final Statement

Through this practical assignment, the High School Management System was successfully adapted into a container-based application. Docker was used for packaging, Docker Compose was used for local orchestration, and GitHub Actions was used for CI automation. This demonstrates the relationship between local application development, containerization, orchestration, and automated build pipelines in cloud computing practice.

---

## Appendix A: Important Commands

### Docker Verification

```bash
docker --version
docker compose version
docker run hello-world
```

### Build Docker Image

```bash
docker build -t school-management-system:v1 .
docker images
```

### Run With Docker Compose

```bash
docker compose up -d
docker compose ps
curl.exe http://localhost:8080/api/health
docker compose logs app
docker compose down
```

### Automated Test

```bash
npm test
```

### Git Commands Used

```bash
git log --oneline
git status
git add .
git commit -m "message"
git push
```

---

## Appendix B: Required Submission Information

**Name:** [Insert your name]  
**NIM:** [Insert your NIM]  
**Class:** [Insert your class]  
**Application Name:** High School Management System  

**GitHub Repository Link:** https://github.com/Richmiz/High-School-Management-System  
**Failed Pipeline Link:** [Insert failed GitHub Actions workflow link]  
**Successful Pipeline Link:** [Insert successful GitHub Actions workflow link]  
**Video Demonstration Link:** [Insert video link]  
**Online Application Link:** Optional / Not required  

**Report File Name:** `NIM_Name_TugasPraktikumCloud.pdf`

