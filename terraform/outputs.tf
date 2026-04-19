# ── Task 1 outputs ────────────────────────────────────────────────────────────
output "vpc_id" {
  description = "ID of the VPC"
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "IDs of public subnets"
  value       = module.vpc.public_subnet_ids
}

output "private_subnet_ids" {
  description = "IDs of private subnets"
  value       = module.vpc.private_subnet_ids
}

output "nat_gateway_id" {
  description = "ID of the NAT Gateway"
  value       = module.vpc.nat_gateway_id
}

# ── Task 2 outputs ────────────────────────────────────────────────────────────
output "web_server_public_ip" {
  description = "Public IP of the web server"
  value       = module.web_server.public_ip
}

output "web_server_instance_id" {
  description = "Instance ID of the web server"
  value       = module.web_server.instance_id
}

output "db_server_private_ip" {
  description = "Private IP of the DB server"
  value       = module.db_server.private_ip
}

output "ssh_command" {
  description = "SSH command to connect to the web server"
  value       = "ssh -i tasky-key.pem ubuntu@${module.web_server.public_ip}"
}

# ── Task 3 outputs ────────────────────────────────────────────────────────────
output "s3_bucket_name" {
  description = "Name of the Terraform state S3 bucket"
  value       = aws_s3_bucket.terraform_state.bucket
}

output "dynamodb_table_name" {
  description = "Name of the DynamoDB state lock table"
  value       = aws_dynamodb_table.terraform_locks.name
}

# ── Task 5 outputs ────────────────────────────────────────────────────────────
output "alb_dns_name" {
  description = "DNS name of the Application Load Balancer"
  value       = aws_lb.web.dns_name
}
