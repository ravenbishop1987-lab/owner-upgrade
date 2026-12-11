# Deploying the owner-upgrade app on Fly

One machine, one small disk. The machine sleeps when idle and wakes by itself, so it costs very little.
Everything below is run by you, in your own terminal. Secrets go in Fly's secret store, never in this repository.

## One time
1. Install the Fly command line tool and log in:  `fly auth login`
2. Pick a unique app name and put it in `fly.toml` (the `app = ...` line).
3. Create the app without deploying:  `fly apps create YOUR-APP-NAME`
4. Create the disk (1 GB is plenty), in the same region as `primary_region`:  `fly volumes create owner_data --size 1 --region iad -a YOUR-APP-NAME`
5. Set the secrets (type the values yourself; do not paste them anywhere else):

       fly secrets set -a YOUR-APP-NAME ADMIN_PASSWORD="a-long-password" STRIPE_WEBHOOK_SECRET="whsec_..."

   Add `MONTHLY_WEBHOOK_SECRET` only if you use the generic signed webhook.
6. Deploy:  `fly deploy -a YOUR-APP-NAME`  (keep it to ONE machine: `fly scale count 1 -a YOUR-APP-NAME`)

Your address is `https://YOUR-APP-NAME.fly.dev`. In Stripe, point the webhook at `https://YOUR-APP-NAME.fly.dev/webhooks/stripe`
and send customers to `https://YOUR-APP-NAME.fly.dev/welcome` after payment.

## Moving your current data over (optional)
Your members, settings and lessons are files in your local folder (`members.json`, `owner-offer.json`, `owner-pay.json`, `training.json`, `products.json`, ...).
Copy the ones you want onto the disk with `fly ssh sftp shell -a YOUR-APP-NAME` (put them in `/data`), then restart the machine.
Do NOT copy `admin-password.txt`. Leave out anything you do not want on the server.

## Backups
The data is plain files in `/data`. Download them now and then:  `fly ssh sftp get /data/members.json` (and the others).
