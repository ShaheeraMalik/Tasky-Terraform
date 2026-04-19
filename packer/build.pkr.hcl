packer {
  required_plugins {
    amazon = {
      version = ">= 1.2.0"
      source  = "github.com/hashicorp/amazon"
    }
  }
}

variable "region" {
  type    = string
  default = "eu-north-1"
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}

# Dynamically fetch latest Ubuntu 22.04 LTS AMI
data "amazon-ami" "ubuntu" {
  filters = {
    name                = "ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"
    root-device-type    = "ebs"
    virtualization-type = "hvm"
  }
  most_recent = true
  owners      = ["099720109477"] # Canonical
  region      = var.region
}

source "amazon-ebs" "ubuntu" {
  ami_name      = "tasky-custom-ami-{{timestamp}}"
  instance_type = var.instance_type
  region        = var.region
  source_ami    = data.amazon-ami.ubuntu.id
  ssh_username  = "ubuntu"

  tags = {
    Name        = "Tasky Custom AMI"
    Builder     = "Packer"
    BaseOS      = "Ubuntu 22.04 LTS"
    Environment = "tasky"
  }
}

build {
  name    = "tasky-ami"
  sources = ["source.amazon-ebs.ubuntu"]

  provisioner "shell" {
    inline = [
      "sudo apt-get update -y",
      "sudo apt-get install -y nginx curl",
      "sudo systemctl enable nginx",
      "sudo systemctl start nginx",
      "echo '<!DOCTYPE html><html><head><title>Tasky</title></head><body><h1>Tasky Custom AMI</h1><p>Built with Packer on Ubuntu 22.04. Nginx pre-installed.</p></body></html>' | sudo tee /var/www/html/index.html"
    ]
  }
}
