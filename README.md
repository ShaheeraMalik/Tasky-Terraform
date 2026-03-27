# Tasky

A simple task manager built with Next.js, Node.js, and MongoDB — containerized with Docker and deployed on Kubernetes.

## Tools & Technologies

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, Tailwind CSS, TypeScript |
| Backend | Node.js, Express.js |
| Database | MongoDB 7, Mongoose |
| Containerization | Docker, Docker Compose |
| Orchestration | Kubernetes (minikube) |

## Application Architecture

```
Browser
  │
  └── Frontend (Next.js) :3000
        │  API proxy route (/api/*)
        └── Backend (Express) :5000
              │
              └── MongoDB :27017
```

The frontend proxies all API calls server-side to the backend using the `BACKEND_URL` environment variable, so the same image works in both Docker Compose and Kubernetes without rebuilding.

## Project Structure

```
Tasky/
├── backend/
│   ├── models/Task.js          # Mongoose schema
│   ├── routes/tasks.js         # CRUD routes
│   ├── server.js               # Express entry point
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── app/
│   │   ├── api/[...path]/
│   │   │   └── route.ts        # Backend proxy route
│   │   ├── page.tsx            # Main UI
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── next.config.ts
│   └── Dockerfile
├── k8s/
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── mongo/
│   │   ├── pv.yaml
│   │   ├── pvc.yaml
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   ├── backend/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── hpa.yaml
│   └── frontend/
│       ├── deployment.yaml
│       ├── service.yaml
│       └── hpa.yaml
└── docker-compose.yml
```

## Docker

### Build images

```bash
docker build -t tasky-backend:latest ./backend
docker build -t tasky-frontend:latest ./frontend
```

### Run individually

```bash
# MongoDB
docker run -d -p 27017:27017 mongo:7

# Backend
docker run -d -p 5000:5000 \
  -e MONGO_URI=mongodb://host.docker.internal:27017/tasky \
  tasky-backend:latest

# Frontend
docker run -d -p 3000:3000 \
  -e BACKEND_URL=http://host.docker.internal:5000 \
  tasky-frontend:latest
```

## Docker Compose

Starts all three services on a shared network with a persistent volume for MongoDB.

```bash
# Start
docker compose up -d

# Stop
docker compose down
```

| Service | Host Port |
|---------|-----------|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| MongoDB | localhost:27017 |

## Kubernetes Deployment

### Prerequisites

```bash
minikube start
minikube addons enable metrics-server
```

### Load local images into minikube

```bash
minikube image load tasky-backend:latest
minikube image load tasky-frontend:latest
```

### Apply manifests

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/mongo/
kubectl apply -f k8s/backend/
kubectl apply -f k8s/frontend/
```

### Verify

```bash
kubectl get pods -n tasky
kubectl get svc -n tasky
```

### Access the app

```bash
minikube service tasky-frontend-svc -n tasky --url
```

## Persistent Storage

MongoDB data is stored on a `PersistentVolume` backed by a host path (`/data/tasky-mongo`), claimed via a `PersistentVolumeClaim`. Data survives pod restarts.

```bash
kubectl get pv
kubectl get pvc -n tasky
```

## Scaling (HPA)

Both frontend and backend have a `HorizontalPodAutoscaler` configured:

| Setting | Value |
|---------|-------|
| Min replicas | 2 |
| Max replicas | 5 |
| CPU target | 70% |

```bash
# View HPA status
kubectl get hpa -n tasky

# Watch scaling in real time
kubectl get hpa -n tasky -w
```
