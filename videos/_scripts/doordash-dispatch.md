# How does DoorDash decide which driver gets your order?

Draft 1, 2026-12-15. Clay look, narrated. Target 65–75 s, read at about 150 words
a minute (your 32-second take was about 224).

## Script

Edit anything. One paragraph is one shot. The small labels are shot names, not for reading aloud.

**hook** How does DoorDash decide which driver gets your order?

**guess** You'd think it's whoever is closest.

**wait** But say your food needs fifteen more minutes.

**idle** Then the closest driver just stands there, waiting.

**name** So DoorDash built a system called DeepRed.

**start** Once the restaurant confirms, it gets to work.

**predict** First, it makes three predictions:

**ready** when your food will be ready,

**drive** how long the driving will take,

**accept** and how likely each driver is to say yes.

**zoom** Then it zooms out. You're not the only one hungry.

**together** It weighs lots of orders and drivers at once.

**cycle** And it runs again about every twenty seconds.

**batch** Two orders going the same way? One driver might take both.

**turn** Now the strange part: sometimes the smartest move is to wait.

**soon** If a better driver is finishing up nearby, it can hold your order.

**buzz** Then a phone buzzes, with the pay and the distance.

**decide** Drivers usually get fifty seconds to decide.

**pass** If they pass, it finds someone else.

**payoff** So it's not just who's closest. It's the best bet to get you dinner on time.

### Optional lines, if your take runs short

- after **accept**: It can even consider who owns a pizza bag.
- after **cycle**: New orders, new drivers, new plan.
- after **idle**: Send someone too late, and your fries go cold.
- after **decide**: Saying no is allowed. They're choosing too.

## Fact check

"Read" means I opened the page. "Excerpt" means DoorDash's engineering blog blocks automated
reading, so I only saw search excerpts. Please open those links yourself before recording.

| Line | What the source says | Source | Checked |
|---|---|---|---|
| guess, payoff | Offers go to "the best available Dasher", judged on timeliness, safety, quality and efficiency. Location is one of several factors. | [Dasher help: matching][match] | Read |
| wait, idle | Dispatching too early leaves Dashers waiting at the store. Fifteen minutes is my example, not a DoorDash number. | [Dispatch post, 2021][ml] | Excerpt |
| name | DeepRed is the name of DoorDash's dispatch system. | [Dispatch post, 2021][ml] | Excerpt |
| start | Matching and dispatch start once the restaurant confirms. Some restaurants use a delayed-release setup. | [Order release post, 2023][aor] | Excerpt |
| predict, ready, drive, accept | The ML layer estimates order ready time, travel times, and how likely a Dasher is to accept. | [Dispatch post, 2021][ml] | Excerpt |
| zoom, together | The optimizer makes decisions for the whole marketplace, not order by order. | [Dispatch post, 2021][ml] | Excerpt |
| cycle | The live system makes a decision for each store every dispatch run, "at a 20-second cadence". | [DoorDash paper, 2026][arx] | Read |
| batch | The optimizer trades off delivery speed against batching orders. Dashers can get several orders at once. | [DoorDash paper, 2026][arx], [Dasher help: offers][accept] | Read |
| turn, soon | The last step can delay an offer for a better Dasher expected soon. Matching also considers Dashers finishing a delivery nearby. | [Dispatch post, 2021][ml], [Dasher help: matching][match] | Excerpt, Read |
| buzz | The app shows guaranteed minimum earnings and distance before they decide. | [Dasher app guide][app] | Read |
| decide | "You have 50 seconds to choose to accept the offer (unless otherwise stated in the app)." | [Dasher help: offers][accept] | Read |
| pass | If needed, another Dasher is found and offered the order. | [Dispatch post, 2021][ml] | Excerpt |
| optional: pizza bag | Listed as an example of equipment they consider. | [Dasher help: matching][match] | Read |
| optional: fries | Dispatching too late lets food go cold. Fries are my example. | [Dispatch post, 2021][ml] | Excerpt |
| optional: saying no | Declining is allowed, but it's limited in Earn by Time mode and can lower a Dasher's priority. | [Dasher app guide][app] | Read |

[match]: https://help.doordash.com/en-us/dashers/article/how-do-i-get-matched-with-offers
[accept]: https://help.doordash.com/en-us/dashers/article/how-to-accept-an-order
[app]: https://dasher.doordash.com/en-us/blog/how-to-use-dasher-app
[ml]: https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/
[aor]: https://careersatdoordash.com/?p=9157
[arx]: https://arxiv.org/html/2606.13604

### Changed from the 32-second take

- "The moment you hit place order" became "once the restaurant confirms".
- "Traffic and weather" is out. I found traffic, but weather only as something that affects how
  many offers a Dasher gets.
- "The next best driver" became "someone else". I found no source for a ranked list.
- "Follow for more" is out. The last line answers the hook instead.

### Still a risk

- The DeepRed name and most of its design come from a 2021 post. The 2026 paper describes the live
  system but doesn't use the name. "Built a system called DeepRed" stays true either way.

## When posting

- Add the AI-content label if the platform requires it.
- No DoorDash logo or trade dress in the film, and nothing that suggests they endorse it.
