terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = local.common_tags
  }
}

locals {
  common_tags = {
    Project     = "BaselineOS"
    Environment = "prod"
    ManagedBy   = "terraform"
    Repository  = "baselineOS"
  }
}

module "network" {
  source = "../../modules/network"

  name                 = "baselineos-prod"
  vpc_cidr             = var.vpc_cidr
  az_count             = 3
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  allowed_ssh_cidr     = var.allowed_ssh_cidr
  enable_nat           = true
  tags                 = local.common_tags
}

module "eks" {
  source = "../../modules/eks-or-k8s"

  name                   = "baselineos-prod"
  kubernetes_version     = "1.30"
  vpc_id                 = module.network.vpc_id
  private_subnet_ids     = module.network.private_subnet_ids
  endpoint_public_access = false # prod: private API endpoint only
  tags                   = local.common_tags

  node_groups = {
    general = {
      instance_types = ["m6i.large"]
      min_size       = 2
      max_size       = 6
      desired_size   = 3
      disk_size      = 100
    }
    spot = {
      instance_types = ["t3.large", "m6i.large"]
      min_size       = 0
      max_size       = 4
      desired_size   = 1
      disk_size      = 100
    }
  }
}
