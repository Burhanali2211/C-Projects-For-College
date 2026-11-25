# 🧠 C Programming Interactive Quiz Arena & Leaderboard in C
> **Complete Project Guide, Game Loop Mechanics, Teacher Sabotage Guide & Presentation Defense**

---

## 📑 Table of Contents
1. [Project Overview & Game Mechanics](#1-project-overview--game-mechanics)
2. [Compilation and Execution](#2-compilation-and-execution)
3. [Program Architecture & Data Structures](#3-program-architecture--data-structures)
4. [Deep Dive: Function-by-Function Explanation](#4-deep-dive-function-by-function-explanation)
5. [Complex Concepts Explained](#5-complex-concepts-explained)
6. [Teacher's Sabotage Guide (10 Bug Traps & Instant Fixes)](#6-teachers-sabotage-guide-10-bug-traps--instant-fixes)
7. [Presentation Script (Word-for-Word)](#7-presentation-script-word-for-word)
8. [Teacher Viva Q&A](#8-teacher-viva-qa)

---

## 1. Project Overview & Game Mechanics

The **C Programming Quiz System** is a console competition game designed to test core computer science and C concepts. It features competitive scoring with negative marking, an interactive **50:50 Lifeline**, live answer explanations, accuracy rate tracking, and a Hall of Fame leaderboard.

### Game Rules:
- **Correct Answer**: `+4 Points`
- **Wrong Answer**: `-1 Point` (Competitive negative marking)
- **Skip Question**: `0 Points` (Enter `S`)
- **50:50 Lifeline**: Enter `L` (Removes two incorrect options; one use per round)
- **8 Curated Questions**: Covering format specifiers, data type sizes, loops, pointers, string null-terminators, dynamic memory allocation, and control structures.

---

## 2. Compilation and Execution

### Using GCC / Terminal:
```bash
cd "Quiz_Game_System"
gcc quiz_system.c -o quiz_system.exe
./quiz_system.exe
```

### In Dev-C++ or Code::Blocks:
1. Open `quiz_system.c`.
2. Press **F9** (Compile & Run).

---

## 3. Program Architecture & Data Structures

```c
typedef struct {
    int id;
    char question[150];
    char options[4][60];
    char correctOption; // 'A', 'B', 'C', or 'D'
    char explanation[120];
} Question;

typedef struct {
    char playerName[40];
    int score;
    int correct;
    int wrong;
    float accuracy;
} ScoreRecord;
```

---

## 4. Deep Dive: Function-by-Function Explanation

1. **`void seedQuestionBank()`**: Initializes the 8 C programming questions, 4 options each, correct answers, and educational explanations.
2. **`void playQuiz()`**:
   - Collects player name with `fgets()`.
   - Iterates through `TOTAL_QUESTIONS`.
   - Displays question, options, and available command keys (`A-D`, `L`, `S`).
   - Validates input using `toupper(choice)`.
   - **50:50 Lifeline Logic**: Filters out 2 wrong options and prints the correct answer alongside one decoy.
   - Adjusts score (`+4` or `-1`), prints the concept explanation, and calculates accuracy percentage.
   - Saves final score to `leaderboard[]`.
3. **`void viewLeaderboard()`**: Formatted tabular view of player rankings, scores, and accuracies.
4. **`void studyQuestions()`**: Displays all questions and concept notes for quick revision before exams.

---

## 5. Complex Concepts Explained

### 1. Robust Character Input with `scanf(" %c", &choice)`
Notice the leading space before `%c`: `" %c"`. In C, `%c` normally reads any character—including leftover newlines or spaces. Adding a leading space tells `scanf` to **skip all whitespace** before reading the single character.

### 2. Lifeline Elimination Algorithm
```c
char correct = questionBank[i].correctOption;
char decoy = (correct == 'A') ? 'B' : 'A';
```
This guarantees that the lifeline displays the genuine correct option and exactly one valid alternative, instantly eliminating two incorrect choices.

---

## 6. Teacher's Sabotage Guide (10 Bug Traps & Instant Fixes)

### 🪤 Trap 1: Missing Space in `scanf("%c")`
- **Teacher's edit**: Changing `scanf(" %c", &choice)` to `scanf("%c", &choice)`.
- **Symptom**: Skips questions automatically because it reads the leftover `\n` keypress!
- **Fix**: Keep the space: `scanf(" %c", &choice)`.

### 🪤 Trap 2: Infinite Lifeline Glitch
- **Teacher's edit**: Commenting out `lifelineAvailable = 0;`.
- **Symptom**: Player can use the 50:50 lifeline on every single question!
- **Fix**: Set `lifelineAvailable = 0;` immediately upon activation.

### 🪤 Trap 3: Case-Sensitivity Bug
- **Teacher's edit**: Removing `choice = toupper(choice);`.
- **Symptom**: Typing lowercase `'b'` counts as wrong even when 'B' is correct.
- **Fix**: Use `toupper()` from `<ctype.h>`.

### 🪤 Trap 4: Accuracy Integer Division Bug
- **Teacher's edit**: `accuracy = (correct / TOTAL_QUESTIONS) * 100;`.
- **Symptom**: `correct / TOTAL_QUESTIONS` performs integer division (e.g. $5 / 8 = 0$), so accuracy is always 0%!
- **Fix**: Cast to float: `((float)correct / TOTAL_QUESTIONS) * 100.0f`.

### 🪤 Trap 5: Negative Marking Inverted
- **Teacher's edit**: `score += 1` on wrong answer instead of `score -= 1`.
- **Symptom**: Wrong answers increase player score!
- **Fix**: Subtract 1 point on wrong answer.

### 🪤 Trap 6: Array Index Overflow in Options
- **Teacher's edit**: `for (int opt = 0; opt <= 4; opt++)`.
- **Symptom**: Prints garbage or crashes when accessing `options[4]` (out of 4 elements).
- **Fix**: Use `opt < 4`.

### 🪤 Trap 7: Leaderboard Array Overflow
- **Teacher's edit**: Removing `if (leaderboardCount < MAX_LEADERBOARD)`.
- **Symptom**: Playing 11 games overwrites unallocated memory.
- **Fix**: Guard with `leaderboardCount < MAX_LEADERBOARD`.

### 🪤 Trap 8: Missing `&` in `scanf("%d", &choice)`
- **Teacher's edit**: `scanf("%d", choice)`.
- **Symptom**: Crash / Segfault on menu selection.
- **Fix**: Add `&choice`.

### 🪤 Trap 9: Question Loop Exits Early
- **Teacher's edit**: `for (int i = 0; i < 4; i++)` instead of `TOTAL_QUESTIONS`.
- **Symptom**: Quiz ends abruptly after question 4.
- **Fix**: Loop up to `TOTAL_QUESTIONS`.

### 🪤 Trap 10: Switch Fall-Through
- **Teacher's edit**: Removing `break;` after `case 1:`.
- **Symptom**: Finishing a quiz immediately dumps the leaderboard.
- **Fix**: Add `break;`.

---

## 7. Presentation Script (Word-for-Word)

1. **Introduction**:
   > *"Good morning Sir/Ma'am. Today I am presenting my C project: an **Interactive C Programming Quiz & Leaderboard System**. It features competitive scoring with negative marking, an interactive 50:50 Lifeline, dynamic question evaluation, and leaderboard tracking."*
2. **Demo Walkthrough**:
   - Choose `1`: Enter player name (e.g. "Champion").
   - Q1: Answer `B` (shows Correct +4 and explains `%d`).
   - Q2: Enter `L` (demonstrates **50:50 Lifeline**: options reduce from 4 to 2). Select `C`.
   - Q3: Try entering `L` again: *"Notice the system informs us the lifeline was already spent."*
   - Q3: Answer `S` (shows question skip with 0 penalty).
   - Q4: Intentionally enter wrong answer `A` (shows negative marking: score drops by 1).
   - Complete remaining questions to view the performance summary and conferred title.
   - Choose `2`: View Hall of Fame Leaderboard (shows player record with score and accuracy).
   - Choose `4`: Clean exit.

---

## 8. Teacher Viva Q&A

**Q: Why do you put a space in `scanf(" %c", &choice)`?**
> **A**: *"In C, `%c` does not automatically skip leading whitespace like `%d` or `%s` does. Without the leading space in `" %c"`, the newline character `\n` left over in the input buffer from the previous Enter key would be read as input, causing the question to skip instantly."*

**Q: How does the 50:50 lifeline pick which options to show?**
> **A**: *"It identifies the question's `correctOption`, dynamically selects one alternative decoy, and displays only those two, suppressing the other two incorrect options."*
