# 🎓 C Programming Projects Collection for College Presentation & Viva

A complete, beginner-friendly, teacher-approved suite of **7 production-grade C projects**. Each project is fully modular, documented line-by-line, and includes an extensive presentation guide with **Teacher Sabotage Bug-Hunt Traps**, **Viva Oral Defense Q&A**, and **live presentation scripts**.

---

## 📁 Repository Overview (7 Projects)

| # | Project Name | Primary C Concepts | Key Features |
| :-: | :--- | :--- | :--- |
| **1** | [**Bank_Management_System**](file:///Bank_Management_System) | Global State, Input Buffers, Loops, Switch-Case | PIN Authentication (3 attempts), Balance Inquiry, Deposit, Overdraft-Protected Withdrawal, PIN Change, Account Summary |
| **2** | [**Hangman_Game**](file:///Hangman_Game) | Strings, ASCII Art, Character Search, Game Loops | Word guessing game, dynamic hangman drawing updates, 6-try countdown, hint system |
| **3** | [**Student_Record_System**](file:///Student_Record_System) | Structures (`struct`), Struct Arrays, Linear Search | Student CRUD, roll-number uniqueness, automatic grade & percentage math, class analytics (topper & average) |
| **4** | [**Hospital_Management_System**](file:///Hospital_Management_System) | Multi-field Structs, State Flags, Financial Formulas | Patient admission, automatic doctor assignment by department, room categorization, itemized discharge invoicing |
| **5** | [**Library_Management_System**](file:///Library_Management_System) | Relational Structs, Stock Tracking, Date Math | Book catalog, 14-day borrowing periods, automated overdue fine calculation ($2/day), stock depletion guards |
| **6** | [**Supermarket_Billing_System**](file:///Supermarket_Billing_System) | Dynamic Cart Array, Precision Float Math, Tiered Logic | Real-time POS checkout, stock decrement, duplicate item merging, tiered discounts (5% & 10%), 8% sales tax receipt |
| **7** | [**Quiz_Game_System**](file:///Quiz_Game_System) | 2D Arrays, Character I/O, Elimination Algorithms | 8-question CS challenge, +4/-1 competitive negative marking, interactive 50:50 Lifeline, Hall of Fame leaderboard |

---

## 🛠️ How to Compile & Run Any Project

### In Dev-C++ or Code::Blocks:
1. Open the project folder.
2. Double-click the `.c` file (e.g., `student_system.c` or `bank_system.c`).
3. Press **F9** (or click **Execute -> Compile & Run**).

### In Terminal / PowerShell (Using GCC):
```bash
# 1. Bank Management System
cd Bank_Management_System
gcc bank_system.c -o bank_system.exe
./bank_system.exe

# 2. Student Record System
cd ../Student_Record_System
gcc student_system.c -o student_system.exe
./student_system.exe

# 3. Hospital Management System
cd ../Hospital_Management_System
gcc hospital_system.c -o hospital_system.exe
./hospital_system.exe

# 4. Library Management System
cd ../Library_Management_System
gcc library_system.c -o library_system.exe
./library_system.exe

# 5. Supermarket Billing System
cd ../Supermarket_Billing_System
gcc billing_system.c -o billing_system.exe
./billing_system.exe

# 6. Quiz Game System
cd ../Quiz_Game_System
gcc quiz_system.c -o quiz_system.exe
./quiz_system.exe

# 7. Hangman Game
cd ../Hangman_Game
gcc hangman.c -o hangman.exe
./hangman.exe
```

---

## 🏆 Presentation & Teacher Defense Features
Each individual project folder includes its own dedicated **`README.md`** containing:
1. **Line-by-Line Function Breakdown**: Exactly what each function accepts, returns, and does.
2. **Complex Concepts Explained**: Why `while(getchar() != '\n');` prevents infinite loops, structure copy mechanics, and precision math.
3. **Teacher's Sabotage Guide**: 10 intentional bugs teachers love to inject into code during presentations, what symptoms they cause, and how to fix them in seconds.
4. **Step-by-Step Presentation Script**: Exactly what to say from opening greeting to closing remarks.
5. **Viva Oral Exam Q&A**: Answers to tough conceptual and architectural questions.
