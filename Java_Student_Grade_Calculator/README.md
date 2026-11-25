# 📊 Student Academic Grade & GPA Calculator (Java)
> **Author**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Key Java Concepts**: Classes & Objects, Encapsulation, Array of Doubles, Pass/Fail Thresholds, Formatted Console Tables with `System.out.printf`

---

## 1. Project Overview & Features
- Calculates Percentage, Letter Grades (`A+`, `A`, `B`, `C`, `D`, `F`), and **GPA (0.0 to 4.0 scale)**.
- **Strict Passing Logic**: Even if a student's percentage is high, getting $<40$ marks in any single subject marks them as `FAILED`.
- Pre-seeded with 3 demo students (including one failed subject demonstration).

---

## 2. How to Compile & Run
```bash
cd Java_Student_Grade_Calculator
javac GradeCalculator.java
java GradeCalculator
```

---

## 3. Teacher Sabotage Guide (10 Traps & Fixes)
1. **Teacher edits `< 40.0` check**: Removing it allows students who scored 10 marks in math to pass! Fix: Re-enable subject-wise passing check.
2. **Teacher uses integer division in percentage**: `marks.length` without casting causes decimal loss. Fix: Keep as double.
3. **Teacher flips GPA grades**: Fix: Check highest percentage first (`>= 90` then `>= 80`).
4. **Teacher removes `scanner.nextLine()` after `nextInt()`**: Causes name input to skip. Fix: Keep `scanner.nextLine()`.
5. **Teacher changes `private double[] marks` to public**: Breaks encapsulation. Fix: Keep `private`.
6. **Teacher uses `==` for String comparisons**: Fix: Always use `.equals()`.
7. **Teacher removes `break` in switch**: Fix: Restore `break`.
8. **Teacher sets loop condition to `choice == 3`**: Fix: Keep `choice != 3`.
9. **Teacher allows negative subject marks**: Fix: Validate marks between 0 and 100.
10. **Teacher changes printf format specifier `%s` to `%d` for String**: Causes `IllegalFormatConversionException`. Fix: Use `%s` for strings.

---
*Created by [Burhan Ali](https://github.com/Burhanali2211)*
