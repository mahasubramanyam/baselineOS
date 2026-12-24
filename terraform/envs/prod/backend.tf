terraform {
  backend "s3" {
    bucket         = "baselineos-tfstate"
    key            = "prod/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "baselineos-tfstate-locks"
    encrypt        = true
  }
}
