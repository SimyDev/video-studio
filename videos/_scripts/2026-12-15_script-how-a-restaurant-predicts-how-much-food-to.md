# How does a restaurant know how much food to prep?

## Script

**hook** A restaurant has to cook before anyone orders. So how does it know how much?

**morning** Friday morning. The dining room is empty. The cook is already prepping chicken for tonight.

**guess** Copy yesterday?

**fails** Yesterday was Thursday. Fridays can be a whole different crowd.

**fridays** So they look at the last four Fridays.

**count** Say they sold about sixty chicken sandwiches each night. That's the starting number.

**change** Then they ask what's different about tonight.

**rain** Rain can mean fewer people at the tables, but more delivery orders.

**concert** A concert down the street can pack the place. So sixty becomes seventy.

**fridge** Now somebody checks the fridge. Twenty portions are already prepped.

**subtract** Seventy minus twenty. The prep list says fifty.

**software** Software can forecast every item on the menu, two weeks out.

**trap** But there's a trap. Say the chicken runs out at eight.

**blind** The register says seventy sold. It doesn't count the fifteen people who wanted one and couldn't get it.

**loop** So next Friday's forecast can come out too low. And they run out again.

**fix** So write down when you ran out, not just what you sold.

**payoff** So how does a restaurant know? It doesn't. It starts with past Fridays, adjusts for tonight, and subtracts the fridge.

## Fact check

- **fails**: Advises looking at how specific days behave within a season, and says two days with the same total sales can need very different kitchen and staffing levels. Read: <https://www.restroworks.com/blog/improving-accuracy-in-restaurant-forecasting/>
- **fails**: The amount to have ready should vary by day. Its example is lowering the target for a dessert nobody orders on Wednesdays. Read: <https://www.webstaurantstore.com/article/583/kitchen-prep-lists.html>
- **fridays**: Suggests "comparing this Friday to the last four Fridays or to the same Friday last year." This is one common method, not a universal rule. Read: <https://www.joinhomebase.com/blog/restaurant-forecasting>
- **change**: "You take your past sales, add what you know is coming." Lists weather, events, reservations and promotions as things that drive sales. Read: <https://www.joinhomebase.com/blog/restaurant-forecasting>
- **rain**: "Light rain might reduce dine-in traffic but increase delivery orders." Read: <https://www.restroworks.com/blog/improving-accuracy-in-restaurant-forecasting/>
- **concert**: "Local events such as concerts, sporting events, or art shows can increase customer traffic in the area," and the forecast should be adjusted for them. Read: <https://www.restroworks.com/blog/improving-accuracy-in-restaurant-forecasting/>
- **fridge** and **subtract**: "You must subtract the quantity-on-hand from the par level." Par is the amount needed for that day and shift. Read: <https://www.webstaurantstore.com/article/583/kitchen-prep-lists.html>
- **software**: One vendor says its forecast goes "down to the individual menu item" for each branch over the next 14 days. This is the vendor describing its own product, and other tools may differ. Read: <https://supy.io/blog/learn-restaurant-sales-forecasting>
- **blind**: When something sells out, recorded sales understate what people wanted. Its example is a store that sells out of strawberries at 11 AM and records 100 sold when demand was 200. The study covers fresh grocery retail, not restaurants. Read: <https://arxiv.org/html/2505.16319v1>
- **loop**: "Forecasting models trained on censored sales underestimate true demand," which leads to more stockouts. Same grocery study. Applying it to a restaurant is my step. Read: <https://arxiv.org/html/2505.16319v1>
- **fix**: My advice, drawn from the same study, which uses records of when items were out of stock to correct the demand figures. I found no restaurant source that recommends it in these words. Read: <https://arxiv.org/html/2505.16319v1>
- **Invented examples**: the restaurant, the chicken sandwich, sixty a night, the concert, the jump to seventy, the twenty portions in the fridge, the fifty to prep, running out at eight, and the fifteen people who missed out.

## Notes

**Risks**
- Most of the restaurant sources are software companies or suppliers writing guides. They describe good practice, not what every kitchen does. Some kitchens go by the chef's experience.
- The trap is the strongest part, and its evidence comes from grocery stores. "Can come out too low" is worded with that in mind, so please keep the "can".
- The jump from sixty to seventy is a judgment call in the example, not a formula.
- "Say" in **count** and **trap** marks the numbers as made up. An "example" label on screen in **count** would make it clearer.
- The script is about 195 words, or roughly 78 seconds at 150 words a minute. A fast read should still pass one minute.
- The new hook says "has to cook before anyone orders". That is how prep works for fresh items (the forecast sets how much is made ahead). It is a general description, not a number.

**Lines you could add**
- After **subtract**: "Many restaurants would rather throw some away than run out." A director at the food waste nonprofit ReFED said restaurants "would rather risk waste than risk running out of food." Read: <https://www.smartbrief.com/original/want-not-waste-not>
- After **software**: "But a brand-new restaurant has no past Fridays, so it starts with a guess." WebstaurantStore says to start with an estimated quantity, then track sales until trends show. Read: <https://www.webstaurantstore.com/article/583/kitchen-prep-lists.html>

**Lines you could drop**
- **rain**: the example still works with only the concert.
- **software**: the story holds without it, but it is the line most relevant to software sponsors.
