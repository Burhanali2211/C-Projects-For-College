# 📖 Library Book Tracker & Circulation Manager (Java)
> **Author**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Key Java Concepts**: Encapsulation, State Management (`isIssued`), Object References, ArrayList Searching, Fine Calculations

---

## 1. Project Overview & Features
- Maintains catalog of books with author and availability status.
- Implements 14-day borrowing rules with automated overdue fine calculation ($1.50/day).
- Pre-seeded with 4 classic programming textbooks.

---

## 2. How to Compile & Run
```bash
cd Java_Library_Book_Tracker
javac LibraryTracker.java
java LibraryTracker
```

---

## 3. Teacher Sabotage Guide (10 Traps & Fixes)
1. **Teacher issues an already issued book**: Handled! `if (isIssued)` blocks re-issuing.
2. **Teacher returns a book that was never issued**: Handled! `if (!isIssued)` warns user.
3. **Teacher flips late return logic**: `loanDuration < 14` instead of `> 14`. Fix: Fines apply when duration $>14$.
4. **Teacher removes `scanner.nextLine()`**: Fix: Keep newline clearer before reading strings.
5. **Teacher searches non-existent ID without null check**: Throws `NullPointerException`. Fix: Check `if (book == null)` before invoking methods.
6. **Teacher uses `==` for String**: Fix: Use `.equals()`.
7. **Teacher changes `isIssued` to not reset upon return**: Fix: Ensure `isIssued = false` inside `returnBook()`.
8. **Teacher sets negative return day**: Fix: Validate `returnDay >= issueDay`.
9. **Teacher omits `break` in switch**: Fix: Restore `break`.
10. **Teacher forgets to return fine**: Fix: Return fine as `double`.

---
*Created by [Burhan Ali](https://github.com/Burhanali2211)*
