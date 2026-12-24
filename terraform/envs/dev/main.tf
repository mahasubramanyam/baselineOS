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
    Environment = "dev"
    ManagedBy   = "terraform"
    Repository  = "baselineOS"
  }
}

module "network" {
  source = "../../modules/network"

  name                 = "baselineos-dev"
  vpc_cidr             = var.vpc_cidr
  az_count             = 2
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  allowed_ssh_cidr     = var.allowed_ssh_cidr
  enable_nat           = true
  tags                 = local.common_tags
}

module "eks" {
  source = "../../modules/eks-or-k8s"

  name                   = "baselineos-dev"
  kubernetes_version     = "1.29"
  vpc_id                 = module.network.vpc_id
  private_subnet_ids     = module.network.private_subnet_ids
  endpoint_public_access = true # dev convenience; prod keeps the API private
  tags                   = local.common_tags

  node_groups = {
    general = {
      instance_types = ["t3.medium"]
      min_size       = 1
      max_size       = 3
      desired_size   = 2
      disk_size      = 50
    }
  }
}
