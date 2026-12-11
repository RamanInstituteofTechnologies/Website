# Deploying with Docker, Kubernetes, and AWS — exact commands

This site now has a real small backend (`chat-proxy.php`, `api/data.php`,
a MySQL database — see `SETUP-GUIDE-HOSTINGER-AND-DATABASE.md`), so
containerizing it properly means PHP + MySQL, not just static files in
nginx. The `Dockerfile`, `docker-compose.yml`, and `k8s/` folder in this
project already do this for you — this doc explains how to use them.

Everything below assumes you're running these commands from inside the
project folder (the one containing `index.html`, `Dockerfile`, etc.).

---

## Using this project to practice Docker & Kubernetes

Since your own course curriculum covers Docker and Kubernetes, this
project doubles as a real (not toy) practice lab — a proper multi-tier
app (web + database), not a single static container. Suggested order,
each building on the last:

1. **Single container, no database** — `docker build` + `docker run`
   (Part 1, step 1-4 below). You'll see the site load, but Cloud
   Database status will show "Failed" since there's no MySQL yet —
   expected at this stage.
2. **Multi-container with Docker Compose** — `docker compose up`
   (Part 1, step 5). Now the site AND a real MySQL database are both
   running, wired together, with the schema auto-created. This is the
   point where the Cloud Database test in Admin → Settings actually
   goes green.
3. **Same thing on Kubernetes locally (Minikube)** — Part 2 below.
   Same two pieces (web + MySQL), but now as Deployments, a Service
   for each, a PersistentVolumeClaim so the database survives pod
   restarts, and a ConfigMap + Secret for configuration instead of
   plain environment variables in a compose file.
4. **Extend it yourself** — once the above is working, good next
   exercises using this same project: scale the web Deployment
   (`kubectl scale deployment raman-site --replicas=5` and watch
   requests spread across pods), trigger a rolling update (change the
   Dockerfile slightly, rebuild, re-apply, watch `kubectl rollout
   status` — zero downtime), or intentionally kill a pod
   (`kubectl delete pod <name>`) and watch Kubernetes replace it
   automatically.

---

## Part 1 — Docker (run it locally, no domain needed)

### 1. Install Docker Desktop
Download from docker.com if you don't have it. Confirm it's working:
```bash
docker --version
```

### 2. The Dockerfile is already here
`Dockerfile` in the project root uses `php:8.2-apache` (not plain
nginx) with the `pdo_mysql` extension enabled, since `api/data.php`
needs it to talk to MySQL:
```dockerfile
FROM php:8.2-apache
RUN docker-php-ext-install pdo pdo_mysql
COPY . /var/www/html/
EXPOSE 80
```

### 3. Build the image
```bash
docker build -t raman-institute-site .
```

### 4. Run it locally — web container only, no database yet
```bash
docker run -d -p 8080:80 --name raman-site raman-institute-site
```
Open **http://localhost:8080** — the site loads. The chatbot still
works (Groq's API is reachable over the internet from inside the
container), but Cloud Database status will show "Failed" — there's no
MySQL container yet, which is exactly what step 5 adds.

Useful follow-up commands:
```bash
docker ps                      # see it running
docker logs raman-site         # view logs
docker stop raman-site         # stop it
docker rm raman-site           # remove the stopped container
```

### 5. The real way to run this: Docker Compose (web + MySQL together)
Stop the single container above first (`docker stop raman-site && docker rm raman-site`),
then use the `docker-compose.yml` already in the project root:
```bash
docker compose up --build
```
This starts **two** containers — the site, and a real MySQL database —
wired together, with `mysql/schema.sql` auto-run on the database's
first startup (MySQL's official image does this automatically for any
`.sql` file mounted into `/docker-entrypoint-initdb.d/`, which the
compose file already sets up).

Open **http://localhost:8080** again. This time, Admin Dashboard →
Settings → Cloud Database → **Test Connection** should say "✅
Connected successfully" — you're now running the full stack, exactly
like the Hostinger MySQL setup in `SETUP-GUIDE-HOSTINGER-AND-DATABASE.md`,
just locally.
```bash
docker compose down            # stop everything
docker compose down -v         # stop everything AND delete the database data
```

---

## Part 2 — Kubernetes (local cluster, no domain needed)

This uses **Minikube**, a tool that runs a real single-node Kubernetes
cluster on your own laptop — good for learning/testing before using a
cloud cluster. The manifests are already written for you in the `k8s/`
folder.

### 1. Install Minikube and kubectl
```bash
# macOS
brew install minikube kubectl

# Windows (PowerShell, as Administrator)
choco install minikube kubernetes-cli
```

### 2. Start the local cluster
```bash
minikube start
```

### 3. Point Docker at Minikube's internal registry, then rebuild the image
This makes the image available *inside* the cluster without needing to
push it anywhere:
```bash
eval $(minikube docker-env)          # macOS/Linux
# or on Windows PowerShell:
# minikube docker-env | Invoke-Expression

docker build -t raman-institute-site:latest .
```

### 4. What's in the k8s/ folder
| File | What it does |
|---|---|
| `configmap.yaml` | Non-secret config (DB host, name, user) as environment variables |
| `secret.yaml` | The one secret value (DB password), base64-encoded |
| `mysql-initdb-configmap.yaml` | `mysql/schema.sql`, mounted so MySQL auto-runs it on first start (same idea as Compose's `/docker-entrypoint-initdb.d/`, just the Kubernetes-native way: a ConfigMap mounted as a file) |
| `mysql-pvc.yaml` | Persistent storage for MySQL, so pod restarts don't wipe the database |
| `mysql-deployment.yaml` | MySQL Deployment (1 replica — see note below) + its Service |
| `web-deployment.yaml` | The website's Deployment (2 replicas, with readiness/liveness probes) + its Service |
| `ingress.yaml` | Optional — only needed once you have a real domain on a real cloud cluster |

**Why MySQL is `replicas: 1` while the website is `replicas: 2`:**
the website's pods are stateless — every replica is identical and
reads/writes the same external MySQL database, so Kubernetes can run
as many as you want and load-balance across them freely. MySQL itself
holds the actual data on disk; just adding more MySQL replicas
wouldn't automatically synchronize that data between them (that needs
MySQL's own replication setup, a separate topic) — so for practice,
one MySQL pod backed by a PersistentVolumeClaim is the right model.

### 5. Apply everything
```bash
kubectl apply -f k8s/
kubectl get pods                     # confirm they're all Running
```

### 6. Open it in your browser (no domain needed)
```bash
minikube service raman-site-service
```
This opens your default browser straight to the running site. Check
Admin Dashboard → Settings → Cloud Database → Test Connection here too
— should be green, same as the Compose version.

### 7. Practice exercises once it's running
```bash
# Scale the website to 5 replicas and watch it happen live
kubectl scale deployment raman-site --replicas=5
kubectl get pods -w

# See logs from a specific pod
kubectl get pods                      # copy a pod name
kubectl logs <pod-name>

# Get a shell inside a running pod (e.g. to inspect files)
kubectl exec -it <pod-name> -- bash

# Delete a pod on purpose and watch Kubernetes replace it automatically
kubectl delete pod <pod-name>
kubectl get pods -w

# Simulate a new version: change something small (e.g. add a comment
# to index.html), then:
eval $(minikube docker-env)
docker build -t raman-institute-site:latest .
kubectl rollout restart deployment raman-site
kubectl rollout status deployment raman-site   # watch it roll out with zero downtime
```

### 8. (Optional) Add a domain later, using Ingress
If you eventually deploy this to a real cloud Kubernetes cluster (EKS,
GKE, etc.) with a real domain pointed at it, apply `k8s/ingress.yaml`
(edit the `host:` field to your real domain first) instead of relying
on `minikube service`:
```bash
kubectl apply -f k8s/ingress.yaml
```
Then point your domain's DNS **A record** at your cluster's ingress
controller's external IP address (shown by `kubectl get ingress`).
Full HTTPS/certificate setup for a real domain needs an extra tool
called **cert-manager** — worth asking me to walk through when you get
to that stage, since it's a separate multi-step setup on its own.

---

## Part 3 — AWS

### Option A — Simplest: S3 + CloudFront (no Docker needed)
This is the cheapest and simplest way to run this specific site on AWS
(~$1–3/month) — but it's now only a *partial* fit, worth knowing
upfront: S3 serves static files only, so `chat-proxy.php` and
`api/data.php` (PHP) won't run there at all. The site still loads and
looks correct — those two features just fall back gracefully (chatbot
uses its FAQ list, database falls back to local browser storage). If
you want the full stack working on AWS, use Option B below instead,
or ECS/EKS running the same Docker image from Part 1.

```bash
# 1. Install and configure the AWS CLI first (aws.amazon.com/cli),
#    then run:
aws configure
#    (enter your Access Key ID, Secret Key, region e.g. ap-south-1)

# 2. Create a bucket (name must be globally unique)
aws s3 mb s3://raman-institute-site --region ap-south-1

# 3. Upload all the files
aws s3 sync . s3://raman-institute-site --exclude ".git/*"

# 4. Enable static website hosting on the bucket
aws s3 website s3://raman-institute-site \
  --index-document index.html \
  --error-document 404.html

# 5. Make the bucket contents publicly readable
#    (save this as bucket-policy.json first)
```
`bucket-policy.json`:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadGetObject",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::raman-institute-site/*"
  }]
}
```
```bash
aws s3api put-bucket-policy \
  --bucket raman-institute-site \
  --policy file://bucket-policy.json

# 6. Get your live URL (no domain needed, works immediately)
aws s3api get-bucket-website --bucket raman-institute-site
# your site is now live at:
# http://raman-institute-site.s3-website.ap-south-1.amazonaws.com
```

**Adding a real domain + HTTPS (CloudFront):**
```bash
aws cloudfront create-distribution \
  --origin-domain-name raman-institute-site.s3-website.ap-south-1.amazonaws.com \
  --default-root-object index.html
```
This prints a `DomainName` like `d111111abcdef8.cloudfront.net` — test
that URL first, then in your domain registrar (Hostinger, GoDaddy,
Route 53, etc.) add a **CNAME record** pointing your domain
(e.g. `www.ramaninstitute.com`) at that CloudFront domain. For a
free SSL certificate for your own domain, request one in **AWS
Certificate Manager** (must be in `us-east-1` region for CloudFront)
and attach it to the distribution — ask me to walk through this step
when you're ready, it has a few UI-only steps in the AWS Console.

### Option B — Docker-based: ECR + ECS Fargate
Use this if you specifically want the Docker image itself running on
AWS (e.g. for consistency with the Kubernetes setup above), rather
than the simpler S3 approach.

```bash
# 1. Create a container registry repo
aws ecr create-repository --repository-name raman-institute-site

# 2. Authenticate Docker to ECR (replace ACCOUNT_ID and REGION)
aws ecr get-login-password --region ap-south-1 | \
  docker login --username AWS --password-stdin ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com

# 3. Tag and push your image
docker tag raman-institute-site:latest \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/raman-institute-site:latest

docker push ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/raman-institute-site:latest

# 4. From here, create an ECS Fargate service pointing at that image —
#    this part is easiest done through the AWS Console (ECS → Create
#    Cluster → Fargate → paste the image URI above), since it involves
#    picking a VPC/subnets/load balancer through a wizard. Ask me and
#    I'll walk through each screen when you're at this step.
```
Rough monthly cost for a small Fargate task running this static site:
~$10–15/month (more than S3+CloudFront, since you're paying for an
always-on container rather than pay-per-request storage/CDN) — Option
A is the better fit for this project unless you have a specific reason
to want it containerized on AWS.

---

## Part 4 — Self-hosting on your own physical machine (home/office)

### Read this first — the honest trade-offs
Self-hosting on your own hardware is real and doable, but it's a
meaningfully different commitment than any option above. Be aware of:

- **Your ISP might not give you a public IP at all.** Many home
  internet plans in India (especially on mobile broadband, and some
  fiber ISPs) put you behind **CGNAT** (Carrier-Grade NAT) — meaning
  you share one public IP with hundreds of other customers and *cannot*
  port-forward, no matter what you configure. Check this first (steps
  below) before doing anything else.
- **Reliability**: a power cut, router restart, or ISP outage takes
  your site down — no automatic failover like managed hosting gives you.
- **Upload speed matters, not download.** Most home plans have far
  less upload bandwidth than download — check your plan's upload speed
  if you expect many visitors at once.
- **Security**: opening your home network to the public internet is a
  real attack surface. The steps below include a firewall, but you're
  taking on ongoing responsibility for keeping the machine updated.
- **You're exposing this on the same network as your other home
  devices** unless you specifically isolate it (advanced, not covered
  here).

Given this site now handles real student data (Google Sign-In, exam
records), a ~₹100–300/month VPS (DigitalOcean, Hetzner) or the free
options in the main README are genuinely safer and more reliable
choices for a live production site. This section is here because you
asked, not because it's the recommended path for this specific project
— happy to help either way.

### Step 1 — Check if you're behind CGNAT
On the machine you'll host from, check your local network IP:
```bash
ip addr show    # Linux — look for something like 192.168.x.x or 10.x.x.x
```
Then check what IP the outside world sees:
```bash
curl ifconfig.me
```
Now log into your **router's admin page** (usually `192.168.1.1` or
`192.168.0.1` in a browser) and find its "WAN IP" or "Internet IP"
under Status/Network. **If that number matches what `curl ifconfig.me`
showed you, you have a real public IP** — port forwarding will work.
**If they're different, you're behind CGNAT** — port forwarding won't
work, and you'd need to either call your ISP to ask for a "static
public IP" (sometimes a paid add-on) or use a tunnel service like
**Cloudflare Tunnel** or **Tailscale Funnel** instead (both free — ask
me if this is your situation and I'll give exact steps for that path
instead, it's a different setup).

### Step 2 — Give your server machine a fixed local IP
In your router's admin page, find **DHCP reservation** (sometimes
called "Static Lease") and reserve an IP for your server's MAC address
— e.g. always assign it `192.168.1.50`. Exact menu location varies by
router brand; look for "LAN Setup" or "DHCP Settings."

### Step 3 — Port forward on your router
Still in the router admin page, find **Port Forwarding** (sometimes
under "NAT" or "Virtual Server") and forward:
- External port `80` → `192.168.1.50` port `80`
- External port `443` → `192.168.1.50` port `443`
(using whatever local IP you reserved in Step 2)

### Step 4 — Set up free Dynamic DNS (handles your IP changing)
1. Go to **duckdns.org** → sign in (free, via Google/GitHub) → create a
   subdomain, e.g. `raman-institute.duckdns.org` → note your token
2. On your server, install the DuckDNS updater so it keeps your domain
   pointed at your current IP automatically:
```bash
mkdir ~/duckdns && cd ~/duckdns
cat > duck.sh << 'EOF'
echo url="https://www.duckdns.org/update?domains=raman-institute&token=YOUR_TOKEN_HERE&ip=" | curl -k -o duck.log -K -
EOF
chmod +x duck.sh
# test it once:
./duck.sh
cat duck.log    # should say "OK"

# make it run automatically every 5 minutes:
crontab -e
# add this line:
*/5 * * * * ~/duckdns/duck.sh >/dev/null 2>&1
```

### Step 5 — Install Docker and k3s (lightweight Kubernetes)
`k3s` is a real, production-grade Kubernetes distribution specifically
built for exactly this use case (single machines, edge devices) —
much lighter than the full Kubernetes setup, and it includes an HTTPS-
capable reverse proxy (Traefik) built in, which saves you a lot of
manual certificate work.
```bash
# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Install k3s
curl -sfL https://get.k3s.io | sh -
sudo k3s kubectl get nodes    # confirm it's running
```

### Step 6 — Build and import your site's image
```bash
cd /path/to/this/project     # the folder with index.html
docker build -t raman-institute-site:latest .
docker save raman-institute-site:latest | sudo k3s ctr images import -
```

### Step 7 — Deploy with automatic free HTTPS
Create `k3s-deploy.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: raman-site
spec:
  replicas: 1
  selector:
    matchLabels: { app: raman-site }
  template:
    metadata:
      labels: { app: raman-site }
    spec:
      containers:
        - name: raman-site
          image: raman-institute-site:latest
          imagePullPolicy: Never
          ports: [{ containerPort: 80 }]
---
apiVersion: v1
kind: Service
metadata:
  name: raman-site-svc
spec:
  selector: { app: raman-site }
  ports: [{ port: 80, targetPort: 80 }]
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: raman-site-ingress
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  rules:
    - host: raman-institute.duckdns.org
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: raman-site-svc
                port: { number: 80 }
  tls:
    - hosts: [raman-institute.duckdns.org]
      secretName: raman-site-tls
```
```bash
sudo k3s kubectl apply -f k3s-deploy.yaml
```

For the `cert-manager.io` annotation above to actually issue a free
certificate, you need cert-manager installed once:
```bash
sudo k3s kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
```
Then create a `ClusterIssuer` for Let's Encrypt — this part has a
couple of small YAML details (your email address, ACME server URL)
that are easy to get wrong; ask me when you're at this exact step and
I'll give you the precise file to apply.

### Step 8 — Confirm it's live
Visit `https://raman-institute.duckdns.org` from a phone on mobile data
(not your home WiFi, so you're testing the real public path, not just
your local network) — that confirms the whole chain (router → DuckDNS
→ k3s → HTTPS) is actually working end to end.

---

## Which one should you actually use?

- **Just want it live, cheapest, least effort:** Netlify or Cloudflare
  Pages (free) — see the main README, not this file.
- **Want to learn/practice Docker & Kubernetes:** Part 1 and Part 2
  above, run locally — completely free, no AWS account needed.
- **Want it on AWS specifically:** Option A (S3 + CloudFront) — cheap,
  simple, and the right tool for a static site like this one.
- **Specifically want to self-host on your own machine:** Part 4 above
  — doable, but read the honest trade-offs at the top of that section
  first. A ~₹100–300/month VPS gets you most of the same "it's my own
  server" feeling with far less reliability risk, if that's the actual
  goal rather than using hardware you already own.
