variable "region" {
  description = "AWS region. Keep near US customers per brief §4."
  type        = string
  default     = "us-east-1"
}

variable "app_name" {
  description = "Prefix used for all resource names."
  type        = string
  default     = "loadplot"
}

variable "db_password" {
  description = "RDS master password. Set via terraform.tfvars; do not commit."
  type        = string
  sensitive   = true
}

variable "admin_cidr" {
  description = "CIDR allowed to reach the DB directly (e.g. your IP/32)."
  type        = string
  default     = "0.0.0.0/32"
}

variable "github_repository" {
  description = "`owner/repo` for OIDC trust on the deploy role."
  type        = string
  default     = "owner/loadplot"
}
