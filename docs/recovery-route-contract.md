# Recovery route contract

The recovery form and API share this contract:

| UI label | API obstacle |
|---|---|
| Falta de tiempo | `time` |
| Cansancio o energía baja | `energy` |
| Compromiso poco realista | `unclear` |
| Distracciones | `environment` |
| Perdí de vista mi prioridad | `overload` |
| Otro | `other` |

The form submits `obstacle` and the user's `next_step`. The Worker stores that action in `recovery_events.next_step`, while retaining the independently selected strategy in `strategy_reviews` for the three-day outcome review.

The API must contain exactly one GET and one POST handler for `/api/recovery`. The regression test checks this contract and guards against reintroducing unreachable duplicate handlers.

Run locally with:

```sh
node --input-type=module --check < worker.js
node --test tests/recovery-route-contract.test.mjs
```

This patch changes no D1 schema, live user data, Worker deployment, or protected baseline.
