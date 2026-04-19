#!/bin/bash
set -e

apt-get update -y
apt-get install -y nginx stress-ng

# Fetch instance ID from EC2 metadata service
INSTANCE_ID=$(curl -s http://169.254.169.254/latest/meta-data/instance-id)

cat > /var/www/html/index.html <<HTML
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Tasky ASG Instance</title>
  <style>
    body { font-family: Arial, sans-serif; text-align: center; margin-top: 80px; background: #f4f4f4; }
    .card { display: inline-block; padding: 40px 60px; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
    h1 { color: #333; }
    .instance { font-size: 1.2em; color: #cc6600; font-weight: bold; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Tasky — Auto Scaling Group</h1>
    <p>Instance ID: <span class="instance">${INSTANCE_ID}</span></p>
    <p>Region: eu-north-1</p>
  </div>
</body>
</html>
HTML

systemctl start nginx
systemctl enable nginx
