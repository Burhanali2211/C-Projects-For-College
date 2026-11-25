# 📦 Retail Inventory & Stock Valuation Manager (Java)
> **Author**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Key Java Concepts**: Classes & Objects, Encapsulation, Inventory Depletion/Replenishment, Asset Valuation Summation, Threshold Alerts

---

## 1. Project Overview & Features
- Tracks inventory items with unit prices and stock levels.
- Calculates **Total Inventory Asset Valuation** ($\sum \text{Stock} \times \text{Price}$).
- Automatically triggers **Low Stock Reorder Alerts** when quantity reaches or drops below minimum thresholds.
- Pre-seeded with 4 computer accessory items.

---

## 2. How to Compile & Run
```bash
cd Java_Inventory_Stock_Manager
javac InventoryManager.java
java InventoryManager
```

---

## 3. Teacher Sabotage Guide (10 Traps & Fixes)
1. **Teacher sells more than stock**: Checked by `if (amount > quantity)` preventing negative inventory.
2. **Teacher sells negative amount**: Blocked by `if (amount <= 0)`.
3. **Teacher flips reorder alert**: `quantity >= reorderLevel` instead of `<=`. Fix: Alert triggers when `quantity <= reorderLevel`.
4. **Teacher uses integer multiplication causing decimal loss in valuation**: Fix: Keep `unitPrice` as `double`.
5. **Teacher removes null check in `findItem()`**: Throws `NullPointerException`. Fix: Ensure `null` check.
6. **Teacher uses `==` for String**: Fix: Use `.equals()`.
7. **Teacher removes `break` in switch**: Fix: Restore `break`.
8. **Teacher sets restock to overwrite instead of increment**: `this.quantity = amount` instead of `+=`. Fix: Use `+=`.
9. **Teacher omits grand total in inventory**: Fix: Sum `it.getTotalValue()` in loop.
10. **Teacher changes loop condition**: Fix: Keep `choice != 4`.

---
*Created by [Burhan Ali](https://github.com/Burhanali2211)*
