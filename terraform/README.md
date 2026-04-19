# Tasky AWS Infrastructure — Terraform

Assignment 3 | Software Reengineering | 22F-3699 Shaheera Imtiaz

## Prerequisites

- [Terraform >= 1.5.0](https://developer.hashicorp.com/terraform/install)
- [Packer >= 1.9.0](https://developer.hashicorp.com/packer/install)
- AWS CLI configured (`aws configure`) with region `eu-north-1`

## Folder Structure

```
terraform/
├── main.tf             # VPC, security, compute module calls + key pair
├── providers.tf        # Provider versions and config
├── variables.tf        # All input variables
├── terraform.tfvars    # Variable values
├── outputs.tf          # All outputs (VPC ID, IPs, ALB DNS, etc.)
├── s3.tf               # Task 3: S3 bucket, DynamoDB, IAM role
├── asg.tf              # Task 4: Launch template, ASG, scaling policies, CloudWatch alarms
├── alb.tf              # Task 5: ALB, target group, listener, ASG attachment
├── backend.tf          # Task 3: S3 backend config (commented — see instructions)
├── scripts/
│   ├── web_user_data.sh    # Nginx + instance ID page for EC2
│   └── asg_user_data.sh    # Nginx + stress-ng for ASG instances
└── modules/
    ├── vpc/            # Task 1 + 6: VPC, subnets, IGW, NAT, route tables
    ├── security/       # Task 2 + 6: ALB SG, web SG, DB SG
    └── compute/        # Task 2 + 6: EC2 instance with validation
packer/
└── build.pkr.hcl       # Task 6: Custom AMI with Nginx pre-installed
```

## How to Deploy

### Phase 1 — Apply infrastructure (local state)

```bash
cd terraform

# Initialize providers
terraform init

# Preview changes
terraform plan

# Apply all resources
terraform apply
```

After apply, note the outputs:
- `web_server_public_ip` — access Nginx at http://<ip>
- `ssh_command` — SSH into the web server
- `alb_dns_name` — ALB endpoint
- `s3_bucket_name` — needed for Phase 2

### Phase 2 — Migrate state to S3 (Task 3)

```bash
# Get the bucket name
terraform output s3_bucket_name

# Edit backend.tf — uncomment the terraform { backend "s3" { ... } } block
# Replace BUCKET_NAME_HERE with the actual bucket name

# Migrate state
terraform init -migrate-state
# Type "yes" when prompted
```

### Phase 3 — Use Packer-built AMI (Task 6)

```bash
cd ../packer

# Initialize Packer plugins
packer init build.pkr.hcl

# Build the custom AMI (takes ~5 min)
packer build build.pkr.hcl

# Note the AMI ID from output, e.g.: ami-0abc123...
# Then back in terraform/, update terraform.tfvars:
#   ami_id = "ami-0abc123..."
# Re-apply:
terraform apply
```

### Destroy all resources

```bash
cd terraform
terraform destroy
```

## Validate variable validation

```bash
# This should produce a Terraform error:
terraform plan -var="instance_type=t2.large"
```

## SSH Bastion Pattern (Task 2)

```bash
# Copy key to use as agent
ssh-add tasky-key.pem

# SSH to public web server
ssh -A ubuntu@<web_server_public_ip>

# From inside the web server, SSH to private DB server
ssh ubuntu@<db_server_private_ip>
```

## Stress Test — ASG Scale-Out (Task 4)

```bash
# SSH into an ASG instance
ssh -i tasky-key.pem ubuntu@<asg_instance_ip>

# Run stress for 5 minutes — triggers scale-out alarm (CPU >= 60%)
stress-ng --cpu 0 --timeout 300s

# Watch ASG activity in AWS Console → EC2 → Auto Scaling Groups → Activity tab
```
