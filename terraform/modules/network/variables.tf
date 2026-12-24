variable "name" {
  description = "Environment-scoped name prefix, e.g. baselineos-dev"
  type        = string
}
variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
}
variable "az_count" {
  description = "Number of availability zones to spread subnets across"
  type        = number
  default     = 2
}
variable "public_subnet_cidrs" {
  description = "CIDRs for public subnets (one per AZ)"
  type        = list(string)
}
variable "private_subnet_cidrs" {
  description = "CIDRs for private subnets (one per AZ)"
  type        = list(string)
}
variable "allowed_ssh_cidr" {
  description = "CIDR permitted to reach SSH (bastion / corporate VPN). Never 0.0.0.0/0 in prod."
  type        = string
  default     = ""
}
variable "enable_nat" {
  description = "Create a NAT gateway so private nodes can pull images"
  type        = bool
  default     = true
}
variable "tags" {
  description = "Common tags applied to every resource"
  type        = map(string)
  default     = {}
}
