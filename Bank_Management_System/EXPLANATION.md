# Project 2: Bank Account & Mini-ATM System in C

## 📌 Project Overview
The Bank Account & Mini-ATM System is a practical, menu-driven C console program that simulates real-world banking operations. It includes PIN security verification, balance inquiry, cash deposits, cash withdrawals with insufficient balance protection, PIN updates, and account summary generation.

---

## 📂 File Structure
- `bank_system.c`: Complete C source code (~150 lines, cleanly formatted).
- `EXPLANATION.md`: Presentation guide and viva preparation notes.

---

## 🛠️ How to Compile and Run
### Using GCC (Command Line):
```bash
gcc bank_system.c -o bank_system.exe
./bank_system.exe
```
### In Dev-C++:
1. Open `bank_system.c` in Dev-C++.
2. Press **F9** (or click **Execute -> Compile & Run**).

---

## 🔑 Default Credentials for Testing
- **Default PIN**: `1234`
- **Default Account Number**: `100234`
- **Initial Balance**: `$5000.00`

---

## 🧠 Key C Concepts Used

1. **Functions & Modular Design**:
   - `verifyPin()`: Secures the application before opening the main menu.
   - `checkBalance()`: Displays current account balance.
   - `depositMoney()`: Validates input amount and adds to balance.
   - `withdrawMoney()`: Validates that withdrawal does not exceed available balance.
   - `changePin()`: Re-authenticates old PIN, validates new 4-digit range, and updates PIN.
   - `displaySummary()`: Displays formatted account details.

2. **Control Flow**:
   - `while` loop with countdown counter for 3 PIN attempts.
   - `do-while` loop for keeping the main menu active until user explicitly selects option `6` (Exit).
   - `switch-case` statement for cleanly dispatching user menu choices.

3. **Input Buffer Management**:
   - Uses `while(getchar() != '\n');` to discard unexpected non-numeric characters so the program does not enter an infinite loop if a letter is typed into a numeric prompt.

---

## 🎓 Viva & Presentation Questions (For Teachers)

### Q1: "What is the purpose of the `verifyPin()` function?"
> **Answer**: It acts as an authentication gatekeeper. It grants access only if the user inputs the correct 4-digit PIN. To prevent brute-force attacks, it gives the user up to 3 attempts before locking the card and stopping execution.

### Q2: "How does the system prevent withdrawing more money than is available?"
> **Answer**: In `withdrawMoney()`, before modifying the `balance`, we check:
> `if (amount > balance)`
> If true, it cancels the transaction and warns the user about insufficient funds. Only if `amount <= balance` does it proceed to subtract the amount: `balance = balance - amount`.

### Q3: "Why did you use a `do-while` loop in `main()` instead of a standard `while` loop?"
> **Answer**: A `do-while` loop guarantees that the body of the loop executes at least once. This is the standard choice for menu-driven programs because we always want to show the menu to the user at least once before checking if they want to exit (`choice != 6`).

### Q4: "What does `while (getchar() != '\n');` do?"
> **Answer**: If the user accidentally enters invalid input (like letters instead of numbers), characters stay trapped in the input buffer, which can cause `scanf` to misbehave repeatedly. This line clears the buffer up to the newline, keeping the program robust and crash-free.

### Q5: "What makes this project practical for real-world scenarios?"
> **Answer**: It models real business logic: credential verification, account balance state preservation, error handling for negative deposits, boundary checks on PIN length, and a clear user interface.
