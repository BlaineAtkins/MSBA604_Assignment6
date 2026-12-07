# Executive Decision Brief & Reflection

## Part 1: Executive Decision Brief

### Business Context & Analytical Models Compared

**Who is the decision-maker, what decision are they making, and what are Model A (baseline) and Model B?**
Decision makers would be anyone trying to reduce deaths in vehichle crashes. They could be deciding how to increase safety of vehicles by seeing where the most fatalities occor. Model A vs B is specific to the AVG Speed calculations -- one goes by average speed of all vehicles in that speed limit bucket, the other shows only the average speed of those going at least 5 mph over the limit (becuase those were likely the ones where speeding was a factor in the crash)

### Performance Metrics Chosen & Why

**Which performance metrics evaluate your models, and how are they defined in your Malloy semantic model?**
Speed as compared to speed limits and deaths. Significant speeding is defined as >5mph over the limit. Deaths was going to sort crashes in to fatal vs. not fatal, but it turned out every crash in the dataset was fatal.

**Why do they fit this business context better than at least one weaker or misleading metric you rejected?**
Creating safer roads would mean fewer deaths, so this makes sense to be a leading metric. I started out focusing more on vehicle makes, but pivoted since there's not a good way to see the crashes as a percentage of the number of those vehicles on the road.

### Model Evaluation Results

**How do Model A and Model B compare overall, using specific numbers from your dashboard?**
On average, the average speed of significant speeders is 20 mph higher per bucket than the average speed of all crashes.

**How do they compare across at least one key segment? Where does the winning model outperform, and where does it still struggle?**
The improved model still doens't do a great job of showing the spread of crash speeds beyond the average. A series of box-and-whisker plots may do a better job.

### Strategic Business Recommendation

**What is your clear, actionable recommendation, and what quantitative evidence from your dashboard supports it?**
This is a rather obvious, not realistic outcome, but the dashboard clearly shows that an increase in travel speed correlates with an increase in death above 80 mph. Since the maximum speed limit is already 80 mph, the reccomendation is to keep that speed limit, and find ways to encourage drivers to stay below it.

**What is the expected impact?**
Minimal impact, since this is what is already happening.

**What are the key trade-offs or limitations?**
Inability to control driver behavior is a limitation.

**What metric would you monitor after rollout?**
Number of vehicles travelling over 80 mph.

## Part 2: Technical & Design Reflection

### Before and after the semantic model

**Which definitions did you add to stop the AI guessing?**
Definitions on what "significant speeding" meant.

**Describe one question where the AI gave a different answer before and after.**
Number of people speeding -- beforehand, the AI assumed anyone over the speed limit was speeding, after, it only counted people going more than 5 mph over (since many vehciles regularly travel within +5mph of the speed limit, and those crashes may not be speed related)
