# ☕ Bank Account & Mini-ATM System (Java OOP)
> **Author**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Key Java Concepts**: Classes & Objects, Encapsulation (`private` fields), Getters/Setters, `ArrayList<String>`, Input Validation with `Scanner`

---

## 1. Project Overview & Credentials
This is an object-oriented Java implementation of an ATM and banking terminal.
- **Default PIN**: `1234`
- **Account Number**: `100234`
- **Initial Balance**: `$5000.00`
- **Extra Feature**: Stores a real-time **Transaction History Audit Trail** using Java `ArrayList`.

---

## 2. How to Compile & Run
```bash
cd Java_Bank_ATM_System
javac BankATM.java
java BankATM
```

---

## 3. Teacher Sabotage Guide (10 Traps & Fixes)
1. **Teacher edits `scanner.hasNextInt()`**: If removed, typing a character throws `InputMismatchException`. Fix: Restore `hasNextInt()` checks.
2. **Teacher changes `private double balance` to `public`**: Violates encapsulation! Fix: Keep fields `private` and access via `getBalance()`.
3. **Teacher flips overdraft check**: `if (amount < balance)` instead of `amount > balance`. Fix: Check `amount > balance`.
4. **Teacher removes `break` in switch**: Leads to switch fall-through. Fix: Restore `break`.
5. **Teacher changes PIN range**: `&&` instead of `||` in `newPin < 1000 || newPin > 9999`. Fix: Keep `||`.
6. **Teacher uses `==` for String comparison**: In Java, strings must be compared using `.equals()`. Fix: Use `str1.equals(str2)`.
7. **Teacher removes `scanner.next()`**: Causes infinite loop on invalid input. Fix: Keep `scanner.next()` to clear the buffer.
8. **Teacher forgets to return boolean in `login()`**: Fix: Ensure `return false` after attempts exhaust.
9. **Teacher allows negative deposit**: Fix: Enforce `amount <= 0` guard.
10. **Teacher modifies `while (choice != 6)` to `choice == 6`**: Loop immediately terminates. Fix: Keep `choice != 6`.

---

## 4. Presentation Script
- Introduce yourself: *"I am Burhan Ali, presenting an Object-Oriented Banking & ATM System in Java."*
- Demonstrate login with wrong PIN twice, then `1234`.
- Check balance, deposit $1500, withdraw $2000, attempt overdraft with $10000 (rejected!).
- Show **Option 4: Mini-Statement** showing full audit trail logged into the `ArrayList`.
- Exit cleanly.

---
*Created by [Burhan Ali](https://github.com/Burhanali2211)*
