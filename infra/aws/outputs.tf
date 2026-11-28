output "ecr_repository_url" {
  value = aws_ecr_repository.api.repository_url
}

output "s3_bucket" {
  value = aws_s3_bucket.exports.bucket
}

output "rds_endpoint" {
  value = aws_db_instance.main.endpoint
}

output "cloudwatch_log_group" {
  value = aws_cloudwatch_log_group.api.name
}

output "github_deploy_role_arn" {
  value = aws_iam_role.github_deploy.arn
}
