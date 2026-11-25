# 📚 Campus Library Management & Fine Tracking System in C
> **Complete Project Guide, Stock & Borrowing Mechanics, Teacher Sabotage Traps & Presentation Defense**

---

## 📑 Table of Contents
1. [Project Overview & Seed Data](#1-project-overview--seed-data)
2. [Compilation and Execution](#2-compilation-and-execution)
3. [Program Architecture & Data Structures](#3-program-architecture--data-structures)
4. [Deep Dive: Function-by-Function Explanation](#4-deep-dive-function-by-function-explanation)
5. [Complex Concepts Explained](#5-complex-concepts-explained)
6. [Teacher's Sabotage Guide (10 Bug Traps & Instant Fixes)](#6-teachers-sabotage-guide-10-bug-traps--instant-fixes)
7. [Presentation Script (Word-for-Word)](#7-presentation-script-word-for-word)
8. [Teacher Viva Q&A](#8-teacher-viva-qa)

---

## 1. Project Overview & Seed Data

The **Campus Library Management System** is an automated book inventory and student circulation program in C. It monitors total vs available copies in real time, manages 14-day borrowing periods, automatically calculates overdue fines ($2.00 per day), and records complete borrowing histories.

### Pre-Seeded Catalog for Live Demonstration:
| Book ID | Title | Author | Genre | Total | Available | Status |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| **101** | The C Programming Language | Kernighan & Ritchie | Computer Science | 5 | 4 | **In Stock** |
| **102** | Data Structures Using C | Reema Thareja | Computer Science | 3 | 2 | **In Stock** |
| **103** | Clean Code | Robert C. Martin | Software Eng | 4 | 4 | **In Stock** |
| **104** | Operating System Concepts | Silberschatz | Computer Science | 2 | 0 | **OUT OF STOCK** |

### Pre-Seeded Active Loans:
- **Loan #2001**: Book `101` issued to Student Roll `501` (Due Day 15)
- **Loan #2002**: Book `102` issued to Student Roll `502` (Due Day 19)

---

## 2. Compilation and Execution

### Using GCC / Terminal:
```bash
cd "Library_Management_System"
gcc library_system.c -o library_system.exe
./library_system.exe
```

### In Dev-C++ or Code::Blocks:
1. Open `library_system.c`.
2. Press **F9** (Compile & Run).

---

## 3. Program Architecture & Data Structures

```c
typedef struct {
    int id;
    char title[60];
    char author[50];
    char genre[30];
    int totalCopies;
    int availableCopies;
} Book;

typedef struct {
    int issueId;
    int bookId;
    int studentRoll;
    int issueDay;
    int dueDay;
    int isReturned;
    float finePaid;
} IssueRecord;
```

---

## 4. Deep Dive: Function-by-Function Explanation

1. **`void seedLibraryData()`**: Populates books and loan slips. Notice Book 104 is set to `0` available copies to demonstrate out-of-stock validation immediately.
2. **`void displayAllBooks()`**: Prints formatted catalog with stock flags.
3. **`void addBook()`**: Checks ID uniqueness, collects book details with `fgets()`, initializes `availableCopies = totalCopies`.
4. **`void searchBook()`**: Searches by ID and displays full details including availability.
5. **`void issueBook()`**:
   - Checks if book exists.
   - **Out-of-Stock Guard**: If `availableCopies <= 0`, transaction is rejected.
   - Generates unique `issueId`, records student roll, sets `dueDay = issueDay + 14`, and decrements `availableCopies--`.
6. **`void returnBook()`**:
   - Verifies issue slip exists and wasn't already returned.
   - Compares return day with `dueDay`:
     - If $\text{returnDay} > \text{dueDay}$, calculates $\text{Overdue Days} \times \$2.00$.
   - Increments `availableCopies++` and flags `isReturned = 1`.
7. **`void displayIssuedBooks()`**: Displays all active and completed borrowing transactions.

---

## 5. Complex Concepts Explained

### 1. Relational Inventory Sync (Two Struct Arrays Working Together)
When a book is issued, two things happen simultaneously:
1. An `IssueRecord` is created in `issueRecords[]`.
2. The corresponding `Book` in `books[]` has its `availableCopies` decremented.
Upon return, `availableCopies` is incremented. This mirrors how relational databases maintain inventory integrity.

### 2. Overdue Fine Calculation Formula
$$\text{Overdue Days} = \text{Return Day} - \text{Due Day}$$
$$\text{Fine} = \begin{cases} \text{Overdue Days} \times \$2.00 & \text{if } \text{Overdue Days} > 0 \\ \$0.00 & \text{otherwise} \end{cases}$$

---

## 6. Teacher's Sabotage Guide (10 Bug Traps & Instant Fixes)

### 🪤 Trap 1: Allowing Negative Available Copies
- **Teacher's edit**: Removing `if (books[idx].availableCopies <= 0) return;`.
- **Symptom**: System allows issuing Book 104, making available copies `-1`!
- **Fix**: Re-enable the `availableCopies <= 0` guard.

### 🪤 Trap 2: Forgetting to Increment Stock on Return
- **Teacher's edit**: Commenting out `books[bookIdx].availableCopies++;`.
- **Symptom**: Returned books never become available to other students.
- **Fix**: Increment `availableCopies`.

### 🪤 Trap 3: Return Before Issue Day Allowed
- **Teacher's edit**: Removing `returnDay < issueRecords[foundRecordIdx].issueDay`.
- **Symptom**: Student returns a book on "Day -5" before it was even issued.
- **Fix**: Validate that `returnDay >= issueDay`.

### 🪤 Trap 4: Fine Applied When Returned Early
- **Teacher's edit**: `if (overdueDays < 0)` instead of `if (overdueDays > 0)`.
- **Symptom**: On-time students get fined, while late students get fined $0!
- **Fix**: Check `if (overdueDays > 0)`.

### 🪤 Trap 5: Duplicate Return (Double Increment)
- **Teacher's edit**: Commenting out `if (issueRecords[foundRecordIdx].isReturned)`.
- **Symptom**: Returning the same issue slip 5 times inflates book stock beyond `totalCopies`!
- **Fix**: Check `isReturned` flag before processing return.

### 🪤 Trap 6: Array Out-of-Bounds in `nextIssueId`
- **Teacher's edit**: Not incrementing `nextIssueId` (`nextIssueId++`).
- **Symptom**: Every issued book gets the same Issue ID #2003.
- **Fix**: Use `nextIssueId++`.

### 🪤 Trap 7: String Comparison Bug in Book Search
- **Teacher's edit**: Using `if (b.title == searchTitle)` instead of `strcmp()`.
- **Symptom**: Search fails even with identical strings (compares pointer addresses, not string characters).
- **Fix**: Use `strcmp(a, b) == 0`.

### 🪤 Trap 8: Missing `&` in Scanf
- **Teacher's edit**: `scanf("%d", bookId)`.
- **Symptom**: Crash / Segfault on input.
- **Fix**: Restore `&bookId`.

### 🪤 Trap 9: Unbounded String Buffer Overflow
- **Teacher's edit**: Changing `fgets()` to `gets(b.title)`.
- **Symptom**: Dangerous memory vulnerability (`gets` has no length limit and is removed in modern C).
- **Fix**: Always use `fgets(b.title, sizeof(b.title), stdin)`.

### 🪤 Trap 10: Missing Switch Break
- **Teacher's edit**: Removing `break;` after `case 4:`.
- **Symptom**: Issuing a book automatically calls `returnBook()`.
- **Fix**: Add `break;`.

---

## 7. Presentation Script (Word-for-Word)

1. **Introduction**:
   > *"Good morning Sir/Ma'am. Today I am presenting my C project: a **Campus Library Management & Fine Tracking System**. It coordinates book cataloging, stock availability, student circulation, and automatic overdue fine settlement."*
2. **Demo**:
   - Choose `1`: Display catalog (point out Book 104 has 0 available copies).
   - Choose `4`: Attempt to issue Book `104` to show the **out-of-stock guard**.
   - Choose `4`: Issue Book `103` to Roll No `505` on Day `10` (sets Due Day `24`).
   - Choose `6`: View All Loans (shows new active loan #2003).
   - Choose `5`: Return loan `#2001` on Day `20` (5 days late $\times$ $2 = $10.00 fine calculated).
   - Choose `1`: Re-check catalog to show available copies incremented.
   - Choose `7`: Exit.

---

## 8. Teacher Viva Q&A

**Q: Why do you store `totalCopies` and `availableCopies` separately?**
> **A**: *"Because total copies represents permanent institutional assets, whereas available copies represents liquid shelf stock. If 3 copies of a 5-copy book are loaned out, `totalCopies` remains 5 while `availableCopies` drops to 2."*

**Q: How does the system handle overdue fines?**
> **A**: *"When returning a book, we subtract the `dueDay` from the `returnDay`. If positive, the difference is multiplied by `FINE_PER_DAY` ($2.00). If returned on or before the due day, the fine is $0."*
