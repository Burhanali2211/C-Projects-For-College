# Project 1: Hangman Game in C

## 📌 Project Overview
Hangman is a classic word-guessing game implemented in C. The computer chooses a secret programming-related word at random, displays a helpful hint, and masks the letters with underscores (`_`). The player attempts to guess the word letter-by-letter within 6 allowed wrong attempts. Each mistake draws another part of the stick-figure hangman.

---

## 📂 File Structure
- `hangman.c`: Complete C source code.
- `EXPLANATION.md`: Code walkthrough and presentation defense guide.

---

## 🛠️ How to Compile and Run
### Using GCC / MinGW:
```bash
gcc hangman.c -o hangman.exe
./hangman.exe
```
### In Dev-C++ or Code::Blocks:
1. Open `hangman.c`.
2. Press **F9** (or **Execute -> Compile & Run**).

---

## 🧠 Key C Concepts Used
1. **Arrays and Strings**:
   - 2D array of characters (`char words[][20]`) to store a bank of secret words.
   - `revealed[30]` array of flags (`0` for hidden, `1` for revealed) matching each index of the secret word.
   - `char guessedLetters[30]` array to store letters the player has already entered so they don't get penalized twice.
2. **Standard Libraries**:
   - `<stdio.h>` for console input and formatted output (`printf`, `scanf`).
   - `<string.h>` for string manipulation (`strlen`).
   - `<ctype.h>` for character utility functions (`toupper`, `isalpha`).
   - `<stdlib.h>` and `<time.h>` for random word selection (`rand()`, `srand(time(NULL))`).
3. **Control Flow**:
   - `switch(wrongGuesses)` statement to print the hangman visual state cleanly.
   - `while` loop for the active round.
   - `do-while` loop for replaying the game without restarting the program.

---

## 🎓 Viva & Presentation Questions (For Teachers)

### Q1: "Why do you have a leading space in `scanf(" %c", &guess);`?"
> **Answer**: In C, when you press `Enter` on previous inputs, a newline character (`\n`) remains in the keyboard input buffer. Adding a leading space in `" %c"` instructs `scanf` to skip any leading whitespace or newlines and read only the actual entered character.

### Q2: "Why do we use `srand(time(NULL));` in `main()`?"
> **Answer**: The function `rand()` generates pseudo-random numbers based on an initial seed. If we don't seed it, `rand()` will produce the exact same sequence of numbers every time the game runs. By seeding it with `time(NULL)` (current system epoch time in seconds), each playthrough starts with a unique seed, giving true variety in selected words.

### Q3: "How does the game check if the player has won?"
> **Answer**: The function `isWordGuessed(revealed, length)` loops through the `revealed` array. If every character's flag is `1`, it returns `1` (true). If even one character flag is `0`, it returns `0` (false).

### Q4: "Why did you use `toupper()`?"
> **Answer**: It ensures case insensitivity. Whether the player types `'a'` or `'A'`, `toupper()` normalizes it to uppercase `'A'`, matching the uppercase secret word bank.
