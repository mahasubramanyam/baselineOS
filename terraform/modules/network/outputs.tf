output "vpc_id" {
  value = aws_vpc.this.id
}
output "vpc_cidr" {
  value = aws_vpc.this.cidr_block
}
output "public_subnet_ids" {
  value = aws_subnet.public[*].id
}
output "private_subnet_ids" {
  value = aws_subnet.private[*].id
}
output "eks_nodes_sg_id" {
  value = aws_security_group.eks_nodes.id
}
output "alb_sg_id" {
  value = aws_security_group.alb.id
}
output "bastion_sg_id" {
  value = length(aws_security_group.bastion) > 0 ? aws_security_group.bastion[0].id : null
}
output "nat_gateway_id" {
  value = length(aws_nat_gateway.this) > 0 ? aws_nat_gateway.this[0].id : null
}
