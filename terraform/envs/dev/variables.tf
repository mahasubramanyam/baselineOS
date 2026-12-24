variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "vpc_cidr" {
  type    = string
  default = "10.10.0.0/16"
}
variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.10.1.0/24", "10.10.2.0/24"]
}
variable "private_subnet_cidrs" {
  type    = list(string)
  default = ["10.10.11.0/24", "10.10.12.0/24"]
}
variable "allowed_ssh_cidr" {
  description = "Bastion/VPN CIDR allowed to SSH. Set via TF_VAR from your Vault/SSM secret — never commit a real value."
  type        = string
  default     = ""
}
