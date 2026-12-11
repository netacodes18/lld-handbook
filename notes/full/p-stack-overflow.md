Stack Overflow is a question and answer site. People ask questions, others answer, everyone votes, and good contributions earn reputation. It is a useful exercise because the objects are easy to name, but the rules connecting them take some care.

### What are we building?
Users can post questions with tags, answer them, comment, and vote up or down. The person who asked can mark an answer as accepted. Votes and accepted answers change reputation. People can search by keyword, tag or author.

Think of a classroom noticeboard where helpful notes collect stars, and people whose notes collect many stars become trusted.

### Questions to ask first
- Can you vote on your own post?
- Can a vote be changed?
- Who may accept an answer, and can the choice change?
- Do comments get votes? (In this design they do not.)

### Finding the classes
Questions, answers and comments are all pieces of writing with an author. That shared part lives in **`Content`**. Questions and answers can also be voted on and commented on, so **`Post`** adds that, and **`Question`** and **`Answer`** extend it. **`Comment`** extends only `Content`.

This is inheritance used well: each level adds something that all its children truly have.

**`User`** holds a reputation score, **`Tag`** labels questions, and **`StackOverflowService`** is the single entry point that keeps users, questions and answers in maps.

### How voting works
Each post keeps a map from user ID to the vote that user cast. That one map solves two problems:

- Voting the same way twice does nothing.
- Switching from up to down moves the score by **two**, because the old vote is removed and the new one added.

`vote` is `synchronized`, so two votes arriving together cannot corrupt the count.

### Keeping reputation out of the post
A post should not know the reputation rules. So after a vote it only announces what happened, and **`ReputationManager`** listens. This is the **Observer pattern**.

| What happened | Effect |
|---|---|
| Question upvoted | author +5 |
| Answer upvoted | author +10 |
| Answer accepted | answer's author +15 |
| Post downvoted | author -1, voter -2 |

If you later add badges or email alerts, you add another observer. The voting code does not change.

### Searching
`SearchStrategy` has a `filter` method, with versions for keyword, tag and user. `searchQuestions` accepts a list of them and applies one after another, each narrowing the previous result. "Java questions by Asha that mention threads" needs no new class.

### Following one question through
1. Asha posts a question tagged `java`. The service attaches the reputation manager to it.
2. Ravi posts an answer.
3. Asha upvotes it, so Ravi gains 10.
4. Asha accepts it, so Ravi gains another 15.

### Gaps worth noticing
- `acceptAnswer` refuses an answer written by the question's own author, and allows only one accepted answer. It does **not** receive the ID of the person accepting, so it cannot check that only the asker does it.
- When a vote is switched, the score is corrected but the reputation points given for the old vote are not taken back.
- Nothing stops a user voting on their own post.

Each of these is a good, small improvement to try yourself.

### Common mistakes
- Storing only a vote count, so you cannot tell who already voted.
- Changing reputation directly from many places.
- Making `Comment` a post when it should not be votable.

### Extending it
**Badges.** A new observer that counts events per user.

**Large scale search.** Filtering every question is fine for a demo. With millions, keep an index from words and tags to question IDs.

**Closing duplicates.** Give a question a status and refuse new answers when closed.

### Interview questions
**Why an abstract `Post`?** Voting and commenting are identical for questions and answers, so they are written once.

**Why a map for voters?** Looking up one user's vote is instant, and it prevents repeats.

**How would you test reputation?** Send the manager an event and check the user's score, with no service needed.
