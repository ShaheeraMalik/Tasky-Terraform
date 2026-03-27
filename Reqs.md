Assignment 2: Containerization and Deployment using  Docker & Kubernetes 
YOu will design and deploy a containerized application using: • Docker 
• Docker Compose 
• Kubernetes 
Project Requirements 
Select any simple web application which must have following: 
• Frontend service | nextjs
• Backend service  | Nodejs
• Database service (MongoDB) | Mongoose
 must: 
• Containerize the application using Docker 
• Run multiple containers using Docker Compose 
• Deploy the application using Kubernetes YAML manifests 
• Configure persistent storage
• Implement application scaling 
TASK 1: Docker Containerization 
Containerize the application using Docker. 
Requirements: 
• Create a Dockerfile for the application. 
• Build a Docker image. 
• Run the container locally. 
• Verify that the application runs correctly inside the container. 
TASK 2: Multi-Container Setup using Docker Compose Create a Docker Compose configuration to run multiple services. The compose configuration should include: 
• Frontend container 
• Backend container 
• Database container 
Requirements: 
• Define multiple services 
• Configure container networking 
• Use environment variables where necessary 
• Map container ports to host ports 
TASK 3: Kubernetes Deployment 
Deploy the containerized application on a Kubernetes cluster. Students must create Kubernetes YAML files for: 
Deployment 
Requirements:
• Deploy frontend and backend applications • Use at least 3 replicas 
• Configure container image and ports 
TASK 4: Persistent Storage 
Deploy the database with persistent storage. Requirements: 
Create: 
• Persistent Volume (PV) 
• Persistent Volume Claim (PVC) Mount the volume inside the database container. 
TASK 5: Application Scaling 
Implement Horizontal Pod Autoscaling (HPA). Requirements: 
• Minimum Pods: 2 
• Maximum Pods: 5 
• CPU Utilization Target: 70% 
TASK 6: Documentation 
Create a README.md file containing: • Project overview 
• Tools and technologies used 
• Application architecture 
• Docker build and run instructions • Docker Compose setup 
• Kubernetes deployment steps
• Scaling configuration 
=> Guidelines 
 must have simple complete project folder on git which has following and submits link of  repo. 
o Docker configuration files. 
o Kubernetes YAML files. 
o Screenshots showing: 
1. Running Docker containers 
2. Running Kubernetes pods 
3. Services and scaling configuration. 
-----
Docker Containerization 
Docker Compose Configuration 
Kubernetes Deployment 
Persistent Storage & Scaling 
Documentation & Project Structure 



