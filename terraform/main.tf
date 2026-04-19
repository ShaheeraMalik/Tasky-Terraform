# Lookup latest Ubuntu 22.04 LTS AMI in eu-north-1
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

locals {
  # Use provided AMI or fall back to latest Ubuntu 22.04
  ami_id = var.ami_id != "" ? var.ami_id : data.aws_ami.ubuntu.id
}

# SSH key pair — private key saved locally as tasky-key.pem
resource "tls_private_key" "ssh_key" {
  algorithm = "RSA"
  rsa_bits  = 4096
}

resource "aws_key_pair" "deployer" {
  key_name   = var.key_name
  public_key = tls_private_key.ssh_key.public_key_openssh
}

resource "local_file" "private_key" {
  content         = tls_private_key.ssh_key.private_key_pem
  filename        = "${path.module}/tasky-key.pem"
  file_permission = "0400"
}

# ── Task 1: VPC Module ────────────────────────────────────────────────────────
module "vpc" {
  source = "./modules/vpc"

  vpc_cidr             = var.vpc_cidr
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  environment          = var.environment
}

# ── Task 2: Security Module ───────────────────────────────────────────────────
module "security" {
  source = "./modules/security"

  vpc_id         = module.vpc.vpc_id
  environment    = var.environment
  ssh_allowed_ip = var.ssh_allowed_ip
}

# ── Task 2: Web Server (public subnet) ───────────────────────────────────────
module "web_server" {
  source = "./modules/compute"

  ami_id             = local.ami_id
  instance_type      = var.instance_type
  subnet_id          = module.vpc.public_subnet_ids[0]
  security_group_ids = [module.security.web_sg_id]
  key_name           = aws_key_pair.deployer.key_name
  environment        = var.environment
  instance_name      = "${var.environment}-web-server"
  user_data          = file("${path.module}/scripts/web_user_data.sh")
}

# ── Task 2: DB Server (private subnet, bastion pattern) ──────────────────────
module "db_server" {
  source = "./modules/compute"

  ami_id             = local.ami_id
  instance_type      = var.instance_type
  subnet_id          = module.vpc.private_subnet_ids[0]
  security_group_ids = [module.security.db_sg_id]
  key_name           = aws_key_pair.deployer.key_name
  environment        = var.environment
  instance_name      = "${var.environment}-db-server"
}
