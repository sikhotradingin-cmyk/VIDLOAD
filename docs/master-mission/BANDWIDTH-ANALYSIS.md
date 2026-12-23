# Bandwidth analysis — VIDLOAD.IN V3.0 Local MVP

Updated 2026-12-19 UTC. Clearly separates **actual local observations** from **extrapolated monthly scenarios**.

## 1. Actual local measurements

| Asset / path | Measured bytes | Who transferred it | Server memory buffered |
| --- | --- | --- | --- |
| Original sample MP4 (`original.mp4`) | `22,357` bytes | Fixture (`:4001`) → Browser (API relayed **0 bytes**) | Local fixture read |
| Cobalt idle `GET /` check | `5.75 kB` in / `7.23 kB` out | Docker container `vidload-cobalt` | N/A |
| Simulated Cobalt tunnel stream test (`Range 0-15` + full MP4) | `22,373` bytes (`22,357 + 16`) | Simulated tunnel → Fastify streaming → client | Constant chunked backpressure |
| Live social media downloads | **Not yet measured** | Pending owner-authorized Reel | N/A |

## 2. Delivery-mode bandwidth comparison

| Mode | Cobalt server egress | Fastify API egress | Total VIDLOAD egress per 20 MB video |
| --- | --- | --- | --- |
| **Direct source redirect (permitted CDN)** | `0 MB` (metadata only) | `0 MB` | **`~0.01 MB`** (metadata only) |
| **Cobalt tunnel direct to browser** | `20 MB` | `0 MB` | **`20 MB`** *(does NOT equal zero!)* |
| **Cobalt tunnel streamed via Fastify** (current safe local MVP proxy) | `20 MB` internal (loopback / VPC) | `20 MB` external | **`20 MB`** external + `20 MB` internal |
| **Temporary R2 processed output** | `20 MB` ingress to worker | `20 MB` upload AWS→R2 (charged) + `$0` R2 egress | **`20 MB`** AWS egress + R2 ops/storage |

**Key warning:** Never assume a Cobalt tunnel produces zero server bandwidth. Even when the browser pulls directly from Cobalt, Cobalt itself transfers the full media bytes.

## 3. Monthly extrapolations (ASSUMED 20 MB/file, 95% success — NOT measured social traffic)

| Monthly requests | Successful files | 100% direct source (metadata only) | 50% Cobalt/stream, 50% direct | 100% Cobalt/stream |
| --- | --- | --- | --- | --- |
| **10,000** | `9,500` | `~0.1 GB` | `~95 GB` | `~190 GB` |
| **100,000** | `95,000` | `~1 GB` | `~950 GB` | `~1.9 TB` |
| **1,000,000** | `950,000` | `~10 GB` | `~9.5 TB` | `~19 TB` |

*See [COST-MODEL.md](./COST-MODEL.md) for the full 384-row AWS/R2/worker sensitivity grid.*
