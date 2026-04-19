variable "vpc_id" {
  description = "ID of the VPC"
  type        = string
}

variable "environment" {
  description = "Environment name used for tagging"
  type        = string
}

variable "ssh_allowed_ip" {
  description = "IP address allowed for SSH access (CIDR notation without /32)"
  type        = string
}
