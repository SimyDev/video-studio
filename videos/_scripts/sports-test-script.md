# Who is the best scorer in the sample league?

**Video ID:** sports-test-001
**Title:** Who is the best scorer in the sample league?

This is an example of a script file. The league, players and numbers are **invented**, so don't publish the video.

## Voiceover script

Who is the best scorer in the sample league? It's not who you think.

Dre Holt won the scoring title with 29.3 points a game. Ace Marlow was second, at 28.4.

But look at shooting. Marlow hit 51 percent of his shots. Holt hit only 43.

And Marlow did it in fewer minutes: 33 a game, against 38 for Holt.

So per minute on the floor, the runner-up was the better scorer. Every number here is sample data.

## Scene list

| # | VO line | Component | Data keys |
|---|---|---|---|
| 1 | Who is the best scorer in the sample league? | Headline | - |
| 2 | Dre Holt won the scoring title | RankingTable | holt_points, marlow_points, okada_points, vance_points, banks_points |
| 3 | Ace Marlow was second | PlayerCard | marlow_points, marlow_shooting, marlow_minutes |
| 4 | But look at shooting | ComparisonBars | holt_shooting, marlow_shooting |
| 5 | And Marlow did it in fewer minutes | ComparisonBars | holt_minutes, marlow_minutes |
| 6 | So per minute on the floor | StatCard | marlow_points, marlow_minutes |

## stats.json

```json
{
  "stats": [
    {"key": "holt_points", "value": 29.3, "label": "Dre Holt, points per game", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "marlow_points", "value": 28.4, "label": "Ace Marlow, points per game", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "okada_points", "value": 26.9, "label": "Miles Okada, points per game", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "vance_points", "value": 25.2, "label": "Cole Vance, points per game", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "banks_points", "value": 24.8, "label": "Theo Banks, points per game", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "holt_shooting", "value": "43%", "label": "Dre Holt, shooting", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "marlow_shooting", "value": "51%", "label": "Ace Marlow, shooting", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "holt_minutes", "value": 38, "label": "Dre Holt, minutes per game", "source": "Sample data, not real", "as_of": "2026-12-10"},
    {"key": "marlow_minutes", "value": 33, "label": "Ace Marlow, minutes per game", "source": "Sample data, not real", "as_of": "2026-12-10"}
  ]
}
```

## Check list

**Verified:**
- [x] Points per game for Holt and Marlow

**Not 100% sure:**
- [ ] Miles Okada's 26.9 points a game
- [ ] "Better scorer" is judged per minute only
