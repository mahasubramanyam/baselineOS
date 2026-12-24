# Remote state: S3 (versioned + encrypted) with DynamoDB locking.
# The bucket/table below are pre-provisioned once per AWS account by a bootstrap stack.
terraform {
  backend "s3" {
    bucket         = "baselineos-tfstate"
    key            = "dev/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "baselineos-tfstate-locks"
    encrypt        = true
  }
}
