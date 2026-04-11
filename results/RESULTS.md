# Canopy Benchmark Results

Generated: 2026-04-14T20:15:43  
Runs: 144 | Models: opus, sonnet | Runs/arm: 3

## opus

| Task | Canopy Tokens | Baseline Tokens | Savings | C Turns | B Turns | C Duration | B Duration |
|------|--------------|----------------|---------|---------|---------|------------|------------|
| ra-never-hover | 771,516 | 5,843,152 | 87% | 21 | 23 | 106s | 225s |
| ra-completion-pipeline | 250,398 | 2,349,636 | 89% | 12 | 2 | 72s | 151s |
| ra-diagnostic-flow | 265,613 | 4,194,330 | 94% | 11 | 3 | 50s | 154s |
| ra-rename | 229,591 | 2,635,120 | 91% | 10 | 2 | 75s | 135s |
| gitea-pr-review | 292,937 | 3,947,365 | 93% | 13 | 4 | 52s | 126s |
| gitea-auth-flow | 216,413 | 2,667,506 | 92% | 11 | 2 | 59s | 135s |
| gitea-webhook-dispatch | 255,987 | 2,522,679 | 90% | 11 | 2 | 70s | 143s |
| gitea-repo-permissions | 262,412 | 3,134,333 | 92% | 10 | 2 | 61s | 174s |
| sentry-event-ingest | 542,239 | 5,253,132 | 90% | 15 | 4 | 75s | 176s |
| sentry-issue-grouping | 1,194,405 | 2,462,079 | 51% | 26 | 2 | 120s | 181s |
| sentry-alert-rules | 874,677 | 4,780,105 | 82% | 20 | 2 | 108s | 168s |
| sentry-issue-search | 300,957 | 8,218,421 | 96% | 11 | 4 | 60s | 186s |
| **Median** | **279,275** | **3,540,849** | **92%** | | | | |

## sonnet

| Task | Canopy Tokens | Baseline Tokens | Savings | C Turns | B Turns | C Duration | B Duration |
|------|--------------|----------------|---------|---------|---------|------------|------------|
| ra-never-hover | 1,167,595 | 6,143,425 | 81% | 27 | 11 | 115s | 242s |
| ra-completion-pipeline | 349,357 | 2,350,013 | 85% | 12 | 2 | 62s | 150s |
| ra-diagnostic-flow | 332,859 | 3,075,333 | 89% | 15 | 2 | 65s | 153s |
| ra-rename | 306,204 | 2,885,215 | 89% | 11 | 2 | 65s | 158s |
| gitea-pr-review | 507,562 | 2,915,489 | 83% | 20 | 2 | 75s | 117s |
| gitea-auth-flow | 365,743 | 2,824,971 | 87% | 16 | 2 | 59s | 116s |
| gitea-webhook-dispatch | 402,034 | 2,363,793 | 83% | 17 | 2 | 63s | 129s |
| gitea-repo-permissions | 342,691 | 2,507,295 | 86% | 12 | 2 | 69s | 124s |
| sentry-event-ingest | 647,004 | 3,264,926 | 80% | 21 | 2 | 107s | 140s |
| sentry-issue-grouping | 917,709 | 3,162,249 | 71% | 29 | 2 | 134s | 158s |
| sentry-alert-rules | 1,876,649 | 3,809,274 | 51% | 49 | 2 | 150s | 145s |
| sentry-issue-search | 364,404 | 3,870,649 | 91% | 13 | 2 | 74s | 163s |
| **Median** | **383,889** | **2,995,411** | **87%** | | | | |

## Model Comparison

| Model | Median Canopy | Median Baseline | Savings |
|-------|--------------|----------------|--------|
| opus | 293,561 | 3,584,594 | 92% |
| sonnet | 410,717 | 3,025,991 | 86% |

## Token Accuracy Notes

142 runs had >5% stream-json vs JSONL divergence. JSONL totals (subagent-inclusive) used for reporting.

- ra-never-hover/canopy/opus/run1: stream=492,451 jsonl=771,516
- ra-never-hover/canopy/opus/run2: stream=238,264 jsonl=305,535
- ra-never-hover/canopy/opus/run3: stream=930,055 jsonl=1,337,342
- ra-never-hover/baseline/opus/run1: stream=352,612 jsonl=8,485,848
- ra-never-hover/baseline/opus/run2: stream=637,844 jsonl=5,843,152
- ra-never-hover/baseline/opus/run3: stream=537,159 jsonl=4,871,716
- ra-never-hover/canopy/sonnet/run1: stream=796,196 jsonl=1,193,573
- ra-never-hover/canopy/sonnet/run2: stream=773,387 jsonl=1,167,595
- ra-never-hover/canopy/sonnet/run3: stream=981,339 jsonl=1,140,248
- ra-never-hover/baseline/sonnet/run1: stream=498,464 jsonl=6,481,733
- ra-never-hover/baseline/sonnet/run2: stream=165,820 jsonl=6,143,425
- ra-never-hover/baseline/sonnet/run3: stream=197,924 jsonl=5,460,727
- ra-completion-pipeline/canopy/opus/run1: stream=154,966 jsonl=280,023
- ra-completion-pipeline/canopy/opus/run2: stream=150,646 jsonl=229,475
- ra-completion-pipeline/canopy/opus/run3: stream=151,969 jsonl=250,398
- ra-completion-pipeline/baseline/opus/run1: stream=47,623 jsonl=4,095,428
- ra-completion-pipeline/baseline/opus/run2: stream=43,645 jsonl=2,349,636
- ra-completion-pipeline/baseline/opus/run3: stream=42,100 jsonl=2,309,965
- ra-completion-pipeline/canopy/sonnet/run1: stream=191,724 jsonl=257,535
- ra-completion-pipeline/canopy/sonnet/run2: stream=278,615 jsonl=397,933
- ra-completion-pipeline/canopy/sonnet/run3: stream=253,057 jsonl=349,357
- ra-completion-pipeline/baseline/sonnet/run1: stream=41,581 jsonl=2,350,013
- ra-completion-pipeline/baseline/sonnet/run2: stream=42,836 jsonl=2,244,991
- ra-completion-pipeline/baseline/sonnet/run3: stream=42,133 jsonl=2,421,938
- ra-diagnostic-flow/canopy/opus/run1: stream=151,053 jsonl=294,184
- ra-diagnostic-flow/canopy/opus/run2: stream=147,087 jsonl=265,613
- ra-diagnostic-flow/canopy/opus/run3: stream=121,371 jsonl=216,498
- ra-diagnostic-flow/baseline/opus/run1: stream=47,836 jsonl=7,842,576
- ra-diagnostic-flow/baseline/opus/run2: stream=43,857 jsonl=2,741,787
- ra-diagnostic-flow/baseline/opus/run3: stream=46,095 jsonl=4,194,330
- ra-diagnostic-flow/canopy/sonnet/run1: stream=314,493 jsonl=332,859
- ra-diagnostic-flow/canopy/sonnet/run2: stream=411,883 jsonl=595,779
- ra-diagnostic-flow/canopy/sonnet/run3: stream=237,342 jsonl=284,206
- ra-diagnostic-flow/baseline/sonnet/run1: stream=42,276 jsonl=3,075,333
- ra-diagnostic-flow/baseline/sonnet/run2: stream=40,717 jsonl=2,880,679
- ra-diagnostic-flow/baseline/sonnet/run3: stream=40,628 jsonl=3,569,362
- ra-rename/canopy/opus/run1: stream=165,666 jsonl=266,813
- ra-rename/canopy/opus/run2: stream=191,744 jsonl=229,591
- ra-rename/canopy/opus/run3: stream=184,223 jsonl=202,085
- ra-rename/baseline/opus/run1: stream=40,705 jsonl=2,635,120
- ra-rename/baseline/opus/run2: stream=40,313 jsonl=3,545,727
- ra-rename/baseline/opus/run3: stream=39,723 jsonl=2,419,617
- ra-rename/canopy/sonnet/run1: stream=231,435 jsonl=301,970
- ra-rename/canopy/sonnet/run2: stream=234,977 jsonl=306,204
- ra-rename/canopy/sonnet/run3: stream=258,440 jsonl=363,443
- ra-rename/baseline/sonnet/run1: stream=42,729 jsonl=3,117,077
- ra-rename/baseline/sonnet/run2: stream=40,521 jsonl=2,885,215
- ra-rename/baseline/sonnet/run3: stream=39,996 jsonl=2,100,256
- gitea-pr-review/canopy/opus/run1: stream=379,891 jsonl=462,867
- gitea-pr-review/canopy/opus/run2: stream=161,241 jsonl=292,937
- gitea-pr-review/canopy/opus/run3: stream=158,117 jsonl=214,422
- gitea-pr-review/baseline/opus/run1: stream=42,419 jsonl=3,623,460
- gitea-pr-review/baseline/opus/run2: stream=43,914 jsonl=3,947,365
- gitea-pr-review/baseline/opus/run3: stream=46,690 jsonl=5,653,079
- gitea-pr-review/canopy/sonnet/run1: stream=219,269 jsonl=254,735
- gitea-pr-review/canopy/sonnet/run2: stream=539,517 jsonl=575,054
- gitea-pr-review/canopy/sonnet/run3: stream=442,127 jsonl=507,562
- gitea-pr-review/baseline/sonnet/run1: stream=139,898 jsonl=2,915,489
- gitea-pr-review/baseline/sonnet/run2: stream=39,593 jsonl=3,750,758
- gitea-pr-review/baseline/sonnet/run3: stream=39,205 jsonl=2,317,420
- gitea-auth-flow/canopy/opus/run1: stream=410,257 jsonl=565,924
- gitea-auth-flow/canopy/opus/run2: stream=160,967 jsonl=198,117
- gitea-auth-flow/canopy/opus/run3: stream=119,841 jsonl=216,413
- gitea-auth-flow/baseline/opus/run1: stream=45,425 jsonl=5,036,855
- gitea-auth-flow/baseline/opus/run2: stream=41,349 jsonl=2,654,563
- gitea-auth-flow/baseline/opus/run3: stream=41,959 jsonl=2,667,506
- gitea-auth-flow/canopy/sonnet/run1: stream=330,289 jsonl=365,743
- gitea-auth-flow/canopy/sonnet/run2: stream=531,101 jsonl=654,086
- gitea-auth-flow/canopy/sonnet/run3: stream=227,845 jsonl=285,828
- gitea-auth-flow/baseline/sonnet/run1: stream=39,135 jsonl=2,242,264
- gitea-auth-flow/baseline/sonnet/run2: stream=39,272 jsonl=2,850,814
- gitea-auth-flow/baseline/sonnet/run3: stream=39,887 jsonl=2,824,971
- gitea-webhook-dispatch/canopy/opus/run1: stream=141,255 jsonl=255,987
- gitea-webhook-dispatch/canopy/opus/run2: stream=179,563 jsonl=197,171
- gitea-webhook-dispatch/canopy/opus/run3: stream=247,978 jsonl=464,912
- gitea-webhook-dispatch/baseline/opus/run1: stream=39,268 jsonl=2,522,679
- gitea-webhook-dispatch/baseline/opus/run2: stream=41,697 jsonl=1,995,004
- gitea-webhook-dispatch/baseline/opus/run3: stream=42,999 jsonl=2,905,354
- gitea-webhook-dispatch/canopy/sonnet/run1: stream=296,283 jsonl=331,727
- gitea-webhook-dispatch/canopy/sonnet/run2: stream=354,639 jsonl=419,399
- gitea-webhook-dispatch/canopy/sonnet/run3: stream=339,338 jsonl=402,034
- gitea-webhook-dispatch/baseline/sonnet/run1: stream=41,689 jsonl=2,256,417
- gitea-webhook-dispatch/baseline/sonnet/run2: stream=40,557 jsonl=3,008,868
- gitea-webhook-dispatch/baseline/sonnet/run3: stream=41,009 jsonl=2,363,793
- gitea-repo-permissions/canopy/opus/run1: stream=180,817 jsonl=198,380
- gitea-repo-permissions/canopy/opus/run2: stream=461,179 jsonl=631,398
- gitea-repo-permissions/canopy/opus/run3: stream=197,447 jsonl=262,412
- gitea-repo-permissions/baseline/opus/run1: stream=42,532 jsonl=2,947,700
- gitea-repo-permissions/baseline/opus/run2: stream=42,137 jsonl=3,419,348
- gitea-repo-permissions/baseline/opus/run3: stream=43,518 jsonl=3,134,333
- gitea-repo-permissions/canopy/sonnet/run1: stream=244,032 jsonl=342,691
- gitea-repo-permissions/canopy/sonnet/run2: stream=236,536 jsonl=303,894
- gitea-repo-permissions/canopy/sonnet/run3: stream=310,452 jsonl=375,049
- gitea-repo-permissions/baseline/sonnet/run1: stream=39,753 jsonl=2,507,295
- gitea-repo-permissions/baseline/sonnet/run2: stream=41,679 jsonl=2,529,007
- gitea-repo-permissions/baseline/sonnet/run3: stream=40,588 jsonl=2,210,911
- sentry-event-ingest/canopy/opus/run1: stream=450,183 jsonl=570,837
- sentry-event-ingest/canopy/opus/run2: stream=209,453 jsonl=271,569
- sentry-event-ingest/canopy/opus/run3: stream=391,908 jsonl=542,239
- sentry-event-ingest/baseline/opus/run1: stream=47,418 jsonl=3,380,983
- sentry-event-ingest/baseline/opus/run2: stream=50,643 jsonl=9,483,537
- sentry-event-ingest/baseline/opus/run3: stream=729,410 jsonl=5,253,132
- sentry-event-ingest/canopy/sonnet/run1: stream=532,220 jsonl=647,004
- sentry-event-ingest/canopy/sonnet/run2: stream=538,389 jsonl=579,731
- sentry-event-ingest/canopy/sonnet/run3: stream=1,313,097 jsonl=1,404,064
- sentry-event-ingest/baseline/sonnet/run1: stream=46,524 jsonl=3,975,146
- sentry-event-ingest/baseline/sonnet/run2: stream=47,495 jsonl=3,093,871
- sentry-event-ingest/baseline/sonnet/run3: stream=47,335 jsonl=3,264,926
- sentry-issue-grouping/canopy/opus/run1: stream=633,310 jsonl=810,720
- sentry-issue-grouping/canopy/opus/run2: stream=883,292 jsonl=1,247,209
- sentry-issue-grouping/canopy/opus/run3: stream=708,919 jsonl=1,194,405
- sentry-issue-grouping/baseline/opus/run1: stream=48,136 jsonl=3,277,155
- sentry-issue-grouping/baseline/opus/run2: stream=50,195 jsonl=2,462,079
- sentry-issue-grouping/baseline/opus/run3: stream=47,091 jsonl=2,369,021
- sentry-issue-grouping/canopy/sonnet/run1: stream=733,427 jsonl=820,678
- sentry-issue-grouping/canopy/sonnet/run2: stream=831,325 jsonl=917,709
- sentry-issue-grouping/canopy/sonnet/run3: stream=868,092 jsonl=953,584
- sentry-issue-grouping/baseline/sonnet/run1: stream=48,218 jsonl=3,162,249
- sentry-issue-grouping/baseline/sonnet/run2: stream=47,013 jsonl=2,635,531
- sentry-issue-grouping/baseline/sonnet/run3: stream=48,398 jsonl=3,545,447
- sentry-alert-rules/canopy/opus/run1: stream=241,501 jsonl=308,481
- sentry-alert-rules/canopy/opus/run2: stream=1,579,756 jsonl=2,099,731
- sentry-alert-rules/canopy/opus/run3: stream=590,520 jsonl=874,677
- sentry-alert-rules/baseline/opus/run1: stream=46,568 jsonl=4,239,161
- sentry-alert-rules/baseline/opus/run2: stream=47,499 jsonl=4,780,105
- sentry-alert-rules/baseline/opus/run3: stream=50,015 jsonl=6,486,882
- sentry-alert-rules/canopy/sonnet/run3: stream=985,241 jsonl=1,204,902
- sentry-alert-rules/baseline/sonnet/run1: stream=47,568 jsonl=3,809,274
- sentry-alert-rules/baseline/sonnet/run2: stream=197,229 jsonl=3,823,861
- sentry-alert-rules/baseline/sonnet/run3: stream=47,450 jsonl=3,043,113
- sentry-issue-search/canopy/opus/run1: stream=171,082 jsonl=300,957
- sentry-issue-search/canopy/opus/run2: stream=165,307 jsonl=273,823
- sentry-issue-search/canopy/opus/run3: stream=167,535 jsonl=368,602
- sentry-issue-search/baseline/opus/run1: stream=56,396 jsonl=8,429,453
- sentry-issue-search/baseline/opus/run2: stream=48,817 jsonl=4,941,332
- sentry-issue-search/baseline/opus/run3: stream=53,602 jsonl=8,218,421
- sentry-issue-search/canopy/sonnet/run1: stream=282,844 jsonl=352,123
- sentry-issue-search/canopy/sonnet/run2: stream=548,467 jsonl=702,989
- sentry-issue-search/canopy/sonnet/run3: stream=292,869 jsonl=364,404
- sentry-issue-search/baseline/sonnet/run1: stream=45,451 jsonl=3,264,361
- sentry-issue-search/baseline/sonnet/run2: stream=46,272 jsonl=3,870,649
- sentry-issue-search/baseline/sonnet/run3: stream=46,570 jsonl=4,387,398

## Cost

Total: $57.05
