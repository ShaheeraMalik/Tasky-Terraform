# ── S3 Remote Backend (Task 3) ────────────────────────────────────────────────
#
# STEP 1: First apply with local state to create the S3 bucket and DynamoDB table:
#         terraform apply -target=aws_s3_bucket.terraform_state \
#                         -target=aws_s3_bucket_versioning.terraform_state \
#                         -target=aws_s3_bucket_server_side_encryption_configuration.terraform_state \
#                         -target=aws_s3_bucket_public_access_block.terraform_state \
#                         -target=aws_dynamodb_table.terraform_locks
#
# STEP 2: Run: terraform output s3_bucket_name
#         Copy the bucket name output.
#
# STEP 3: Uncomment the block below, replace BUCKET_NAME_HERE with the actual name.
#
# STEP 4: Run: terraform init -migrate-state
#         Confirm "yes" to migrate local state to S3.
#
# ─────────────────────────────────────────────────────────────────────────────

# terraform {
#   backend "s3" {
#     bucket         = "BUCKET_NAME_HERE"
#     key            = "tasky/terraform.tfstate"
#     region         = "eu-north-1"
#     dynamodb_table = "tasky-tf-locks"
#     encrypt        = true
#   }
# }
