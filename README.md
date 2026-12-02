# Voltra

**Rent the GPU that delivers.** → [voltragpu.com](https://voltragpu.com)

Voltra lists every rentable GPU from Vast.ai, RunPod and Akash and ranks them by what they do for your model: estimated tokens per second and cost per 1M tokens, not just the hourly price.

## What's on the site

- **Market**: every live offer, sortable by price, speed and cost per 1M tokens
- **Value**: the cheapest way to run your model, ranked
- **Galaxy**: every offer on one map, with best deals top-left
- **Will it fit**: which GPUs can hold your model
- **Cost**: your daily tokens turned into a monthly bill
- **Bench**: one command to measure the GPU you rented

## How the data works

- Prices are read from the providers' public catalogs every 15 minutes by a GitHub Actions job (`scripts/fetch.mjs`) and saved to `data/snapshot.json`.
- Prices are per GPU-hour, before storage and bandwidth.
- Speed is estimated from each card's memory bandwidth and the model's weight size. It's a ceiling, not a promise.
- Voltra doesn't rent anything and takes no fee. You rent on the provider's own site.

## Links

- Website: [voltragpu.com](https://voltragpu.com)
- X: [@voltragpu_](https://x.com/voltragpu_)
- Email: hello@voltragpu.com
