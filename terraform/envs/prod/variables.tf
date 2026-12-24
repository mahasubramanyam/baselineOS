variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "vpc_cidr" {
  type    = string
  default = "10.20.0.0/16"
}
variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.20.1.0/24", "10.20.2.0/24", "10.20.3.0/24"]
}
variable "private_subnet_cidrs" {
  type    = list(string)
  default = ["10.20.11.0/24", "10.20.12.0/24", "10.20.13.0/24"]
}
variable "allowed_ssh_cidr" {
  description = "Bastion/VPN CIDR allowed to SSH. Injected from Vault/SSM at plan time — never 0.0.0.0/0."
  type        = string
  default     = ""
}
