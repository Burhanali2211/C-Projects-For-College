# ⚡ Electricity Board Billing & Slab Tariff Engine (Java)
> **Author**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Key Java Concepts**: Classes & Objects, Encapsulation, Conditional Branching, Progressive Slabs, Formatted Number Output

---

## 1. Project Overview & Tariff Matrix
Simulates state electricity board billing (PDD) with tiered slab progression:
- **Domestic Rates**:
  - $0 - 100\text{ units}$: $\$1.50 / \text{unit}$
  - $101 - 300\text{ units}$: $\$2.50 / \text{unit}$
  - $> 300\text{ units}$: $\$4.20 / \text{unit}$
  - Fixed meter rent: $\$50.00$
- **Commercial Rates**:
  - $0 - 100\text{ units}$: $\$3.50 / \text{unit}$
  - $101 - 300\text{ units}$: $\$5.50 / \text{unit}$
  - $> 300\text{ units}$: $\$8.00 / \text{unit}$
  - Fixed meter rent: $\$150.00$
- **Government Duty**: $5\%$ added to total energy charges and fixed rent.

---

## 2. How to Compile & Run
```bash
cd Java_Electricity_Billing_System
javac ElectricityBilling.java
java ElectricityBilling
```

---

## 3. Teacher Sabotage Guide (10 Traps & Fixes)
1. **Teacher calculates total units at top slab rate**: E.g. charging all 350 units at $4.20 instead of progressive slabs ($100 \times 1.50 + 200 \times 2.50 + 50 \times 4.20$). Fix: Progressive slab deduction.
2. **Teacher omits fixed meter rent**: Fix: Always include fixed meter rent in total.
3. **Teacher uses `==` for String comparison**: `if (connectionType == "Commercial")` evaluates false! Fix: Use `.equalsIgnoreCase("Commercial")`.
4. **Teacher allows negative unit readings**: Fix: Wrap in `Math.max(0, unitsConsumed)`.
5. **Teacher calculates tax as `total * 5` instead of `* 0.05`**: Fix: Multiply by `0.05`.
6. **Teacher uses `float` with single precision formatting errors**: Fix: Use `double`.
7. **Teacher forgets to close scanner**: Fix: Call `scanner.close()`.
8. **Teacher misses commercial fixed rent rate**: Fix: Set commercial fixed rent to $150.
9. **Teacher swaps domestic and commercial tariffs**: Fix: Verify commercial tariffs are higher.
10. **Teacher introduces division by zero in zero unit usage**: Fix: Handles 0 units cleanly.

---
*Created by [Burhan Ali](https://github.com/Burhanali2211)*
