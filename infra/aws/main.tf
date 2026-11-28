provider "aws" {
  region = var.region
  default_tags {
    tags = {
      app        = var.app_name
      managed_by = "terraform"
    }
  }
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}

# ───── ECR ──────────────────────────────────────────────────────────────────
resource "aws_ecr_repository" "api" {
  name                 = "${var.app_name}-api"
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration {
    scan_on_push = true
  }
}

# ───── S3 (exports, replaces R2) ────────────────────────────────────────────
resource "aws_s3_bucket" "exports" {
  bucket        = "${var.app_name}-prod-${random_id.bucket_suffix.hex}"
  force_destroy = false
}

resource "aws_s3_bucket_versioning" "exports" {
  bucket = aws_s3_bucket.exports.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_public_access_block" "exports" {
  bucket                  = aws_s3_bucket.exports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "exports" {
  bucket = aws_s3_bucket.exports.id
  rule {
    id     = "expire-old-versions"
    status = "Enabled"
    filter {}
    noncurrent_version_expiration { noncurrent_days = 30 }
  }
}

# ───── RDS Postgres (replaces Neon) ─────────────────────────────────────────
resource "aws_db_subnet_group" "default" {
  name       = "${var.app_name}-db"
  subnet_ids = data.aws_subnets.default.ids
}

data "aws_vpc" "default" {
  default = true
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

resource "aws_security_group" "db" {
  name   = "${var.app_name}-db"
  vpc_id = data.aws_vpc.default.id

  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = [var.admin_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "main" {
  identifier                = "${var.app_name}-db"
  engine                    = "postgres"
  engine_version            = "16"
  instance_class            = "db.t4g.micro"
  allocated_storage         = 20
  storage_type              = "gp3"
  username                  = "loadplot"
  password                  = var.db_password
  db_name                   = "loadplot"
  db_subnet_group_name      = aws_db_subnet_group.default.name
  vpc_security_group_ids    = [aws_security_group.db.id]
  backup_retention_period   = 7
  deletion_protection       = true
  skip_final_snapshot       = false
  final_snapshot_identifier = "${var.app_name}-db-final"
}

# ───── Secrets Manager entries ──────────────────────────────────────────────
resource "aws_secretsmanager_secret" "db_password" {
  name = "${var.app_name}/db-password"
}
resource "aws_secretsmanager_secret_version" "db_password" {
  secret_id     = aws_secretsmanager_secret.db_password.id
  secret_string = var.db_password
}

resource "aws_secretsmanager_secret" "ip_hash_salt" {
  name = "${var.app_name}/ip-hash-salt"
}
resource "aws_secretsmanager_secret" "resend_api_key" {
  name = "${var.app_name}/resend-api-key"
}

# ───── CloudWatch log group ─────────────────────────────────────────────────
resource "aws_cloudwatch_log_group" "api" {
  name              = "/${var.app_name}/api"
  retention_in_days = 30
}

# ───── OIDC + deploy role for GitHub Actions ────────────────────────────────
resource "aws_iam_openid_connect_provider" "github" {
  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
}

data "aws_iam_policy_document" "github_assume" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }
    condition {
      test     = "StringLike"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${var.github_repository}:*"]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "github_deploy" {
  name               = "${var.app_name}-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.github_assume.json
}

resource "aws_iam_role_policy_attachment" "ecr_push" {
  role       = aws_iam_role.github_deploy.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser"
}

resource "aws_iam_role_policy_attachment" "ecs_update" {
  role       = aws_iam_role.github_deploy.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonECS_FullAccess"
}

# ───── ECS cluster + Fargate service (skeleton) ─────────────────────────────
# ECS Express Mode uses a Fargate task + an ALB. ALB details (listener, TG,
# target registration) intentionally left as a stub — complete once you know
# the chosen VPC/subnet layout. Keep `terraform validate` clean by omitting
# the actual service until then.
resource "aws_ecs_cluster" "main" {
  name = var.app_name
}
