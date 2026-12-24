variable "name" {
  description = "Cluster name, e.g. baselineos-dev"
  type        = string
}
variable "kubernetes_version" {
  description = "EKS Kubernetes version"
  type        = string
  default     = "1.29"
}
variable "vpc_id" {
  type = string
}
variable "private_subnet_ids" {
  description = "Private subnets for control plane ENIs and node groups"
  type        = list(string)
}
variable "endpoint_public_access" {
  description = "Expose the public API endpoint (dev=true, prod=false recommended behind VPN)"
  type        = bool
  default     = false
}
variable "node_groups" {
  description = "Managed node groups: name -> { instance_types, min, max, desired, disk_size }"
  type = map(object({
    instance_types = list(string)
    min_size       = number
    max_size       = number
    desired_size   = number
    disk_size      = number
  }))
  default = {
    general = {
      instance_types = ["t3.medium"]
      min_size       = 1
      max_size       = 3
      desired_size   = 2
      disk_size      = 50
    }
  }
}
variable "tags" {
  type    = map(string)
  default = {}
}
