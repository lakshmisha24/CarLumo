# CarLumo Deployment Guide 🚀

This guide defines how to deploy the CarLumo full-stack application using Docker and GitHub Actions.

## Prerequisites
- Docker & Docker Compose installed on the server.
- A Linux server (Ubuntu 22.04 recommended) with a public IP.
- Domain name pointed to the server IP.

## 1. Local Development with Docker

To run the entire stack locally in production mode:

```bash
# Build and start all services
docker-compose up --build -d

# Check logs
docker-compose logs -f
```

The app will be available at:
- Frontend: http://localhost
- Backend API: http://localhost/api/
- Admin Panel: http://localhost/admin/

## 2. Production Environment Variables

Create a `.env` file on the server in the root directory:

```env
DEBUG=False
DJANGO_SECRET_KEY=generate_a_secure_random_key_here
POSTGRES_DB=carlumo_prod
POSTGRES_USER=carlumo_admin
POSTGRES_PASSWORD=secure_password_123
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com,backend
CORS_ORIGINS=http://yourdomain.com,https://yourdomain.com
```

## 3. GitHub Actions (CI/CD)

The `.github/workflows/deploy.yml` file handles Continuous Integration.
Every push to `main` triggers:
1. Python dependencies installation & tests.
2. Node.js dependencies installation & build.
3. Docker image build verification.

## 4. Deploying to Cloud (VPS)

1. **SSH into your server**:
   ```bash
   ssh user@your-server-ip
   ```

2. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/CarLumo.git
   cd CarLumo
   ```

3. **Set up `.env`**:
   Copy the example content from step 2 into `.env`.

4. **Run with Docker Compose**:
   ```bash
   docker-compose up --build -d
   ```

5. **Run Migrations & Create Superuser**:
   ```bash
   docker-compose exec backend python manage.py migrate
   docker-compose exec backend python manage.py createsuperuser
   # Enter username/password when prompted
   ```

6. **Seed Data (Optional)**:
   ```bash
   docker-compose exec backend python manage.py seed_listings --count 10
   ```
