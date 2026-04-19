# Tasky — AWS Infrastructure + Kubernetes

**Assignment 3 | Software Reengineering | 8th Semester**

| Detail | Info |
|--------|------|
| Student | Shaheera Imtiaz |
| Roll No | 22F-3699 |
| Repo | Tasky-Terraform |

---

## Overview

Tasky is a simple task manager (Next.js + Node.js + MongoDB). This repo contains:
- Original app with Docker and Kubernetes manifests (from Assignment 2)
- Complete AWS infrastructure provisioned via **Terraform** (Assignment 3)
- Custom AMI built with **Packer**

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, Tailwind CSS, TypeScript |
| Backend | Node.js, Express.js |
| Database | MongoDB 7, Mongoose |
| Containerization | Docker, Docker Compose |
| Orchestration | Kubernetes (minikube) |
| Cloud Infrastructure | AWS (eu-north-1) |
| IaC | Terraform >= 1.5.0 |
| AMI Builder | Packer >= 1.9.0 |

---

## Project Structure

```
Assignment#3/
├── terraform/                  # All AWS infrastructure (Terraform)
│   ├── main.tf                 # VPC, security, compute modules + key pair
│   ├── providers.tf            # Provider versions
│   ├── variables.tf            # Input variables with validation
│   ├── terraform.tfvars        # Variable values (region, IP, instance type)
│   ├── outputs.tf              # VPC ID, IPs, ALB DNS, bucket name
│   ├── s3.tf                   # S3 bucket, DynamoDB, IAM role (Task 3)
│   ├── asg.tf                  # Launch template, ASG, CloudWatch alarms (Task 4)
│   ├── alb.tf                  # ALB, target group, listener (Task 5)
│   ├── backend.tf              # S3 remote backend config (Task 3)
│   ├── scripts/
│   │   ├── web_user_data.sh    # Nginx + instance ID for EC2
│   │   └── asg_user_data.sh    # Nginx + stress-ng for ASG
│   └── modules/
│       ├── vpc/                # Task 1+6: VPC, subnets, IGW, NAT, routes
│       ├── security/           # Task 2+6: ALB SG, web SG, DB SG
│       └── compute/            # Task 2+6: EC2 with instance_type validation
├── packer/
│   └── build.pkr.hcl           # Custom AMI with Nginx pre-installed (Task 6)
├── backend/                    # Node.js Express API
├── frontend/                   # Next.js frontend
├── k8s/                        # Kubernetes manifests
└── docker-compose.yml
```

---

## AWS Infrastructure (Terraform)

### Tasks Implemented

| Task | Description | Marks |
|------|-------------|-------|
| 1 | Custom VPC, 2 public + 2 private subnets, IGW, NAT Gateway, route tables | 20 |
| 2 | Security groups (ALB/web/DB), EC2 instances, SSH key pair, bastion pattern | 20 |
| 3 | S3 bucket (versioned, encrypted), DynamoDB state lock, S3 remote backend | 10 |
| 4 | Launch template, ASG (min 1, max 3), CloudWatch alarms, stress-ng scaling | 20 |
| 5 | ALB, target group with health checks, listener, ASG attachment | 20 |
| 6 | Terraform modules (vpc/security/compute), Packer custom AMI | 10 |

### Prerequisites

- [Terraform >= 1.5.0](https://developer.hashicorp.com/terraform/install)
- [Packer >= 1.9.0](https://developer.hashicorp.com/packer/install)
- AWS CLI configured: `aws configure` (region: `eu-north-1`)

### Deploy

```bash
cd terraform

# Initialize providers and modules
terraform init

# Preview changes
terraform plan

# Apply all 41 resources
terraform apply
```

### Migrate state to S3 (Task 3)

```bash
# 1. Get bucket name
terraform output s3_bucket_name

# 2. Edit backend.tf — uncomment backend block, paste bucket name

# 3. Migrate
terraform init -migrate-state
```

### Validate instance_type input validation

```bash
# Produces validation error — proves Task 2 validation works
terraform plan -var="instance_type=t2.large"
```

### Destroy all resources

```bash
terraform destroy
```

---

## Packer — Custom AMI (Task 6)

```bash
cd packer
packer init build.pkr.hcl
packer build build.pkr.hcl
```

Builds Ubuntu 22.04 AMI with Nginx pre-installed in `eu-north-1`.
Update `ami_id` in `terraform.tfvars` with the output AMI ID, then re-apply Terraform.

---

## SSH Bastion Pattern (Task 2)

```bash
# Copy key to web server
scp -i tasky-key.pem tasky-key.pem ubuntu@<web_public_ip>:/home/ubuntu/tasky-key.pem

# SSH to public web server
ssh -i tasky-key.pem ubuntu@<web_public_ip>

# From web server, SSH to private DB server
ssh -i ~/tasky-key.pem ubuntu@<db_private_ip>
```

---

## ASG Stress Test (Task 4)

```bash
# SSH into ASG instance
ssh -i tasky-key.pem ubuntu@<asg_instance_ip>

# Spike CPU above 60% for 5 minutes — triggers scale-out alarm
stress-ng --cpu 0 --timeout 300s
```

Monitor: **CloudWatch → Alarms** and **EC2 → Auto Scaling Groups → tasky-asg → Activity**

---

## Original App — Docker Compose

```bash
docker compose up -d
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| MongoDB | localhost:27017 |

## Original App — Kubernetes

```bash
minikube start
minikube addons enable metrics-server
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/mongo/
kubectl apply -f k8s/backend/
kubectl apply -f k8s/frontend/
minikube service tasky-frontend-svc -n tasky --url
```
