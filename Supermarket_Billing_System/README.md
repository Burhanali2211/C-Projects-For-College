# 🛒 Supermarket Point-of-Sale (POS) & Tax Billing System in C
> **Complete Project Guide, Financial Computation Mechanics, Teacher Sabotage Guide & Presentation Defense**

---

## 📑 Table of Contents
1. [Project Overview & Default Inventory](#1-project-overview--default-inventory)
2. [Compilation and Execution](#2-compilation-and-execution)
3. [Program Architecture & Data Structures](#3-program-architecture--data-structures)
4. [Deep Dive: Function-by-Function Explanation](#4-deep-dive-function-by-function-explanation)
5. [Complex Concepts Explained](#5-complex-concepts-explained)
6. [Teacher's Sabotage Guide (10 Bug Traps & Instant Fixes)](#6-teachers-sabotage-guide-10-bug-traps--instant-fixes)
7. [Presentation Script (Word-for-Word)](#7-presentation-script-word-for-word)
8. [Teacher Viva Q&A](#8-teacher-viva-qa)

---

## 1. Project Overview & Default Inventory

The **Supermarket Billing System** models modern retail Point-of-Sale (POS) cash registers. It features inventory tracking, real-time cart management, stock depletion validation, tiered promotional discounts, 8% sales tax calculation, and itemized receipt printing.

### Pre-Seeded Store Inventory:
| ID | Product Description | Category | Unit Price | In Stock |
| :---: | :--- | :--- | :---: | :---: |
| **101** | Fresh Milk (1L) | Dairy | $3.50 | 40 |
| **102** | Whole Wheat Bread | Bakery | $2.80 | 25 |
| **103** | Organic Eggs (Dozen) | Dairy | $4.20 | 30 |
| **104** | Wireless Mouse | Electronics | $25.00 | 15 |
| **105** | USB-C Fast Charger | Electronics | $45.00 | 10 |

### Promotional Discount Tiers:
- $\text{Subtotal} \ge \$250.00 \implies \mathbf{10\% \text{ Discount}}$
- $\text{Subtotal} \ge \$100.00 \implies \mathbf{5\% \text{ Discount}}$
- Sales Tax (GST/VAT): $\mathbf{8\%}$ applied to taxable amount after discount.

---

## 2. Compilation and Execution

### Using GCC / Terminal:
```bash
cd "Supermarket_Billing_System"
gcc billing_system.c -o billing_system.exe
./billing_system.exe
```

### In Dev-C++ or Code::Blocks:
1. Open `billing_system.c`.
2. Press **F9** (Compile & Run).

---

## 3. Program Architecture & Data Structures

```c
typedef struct {
    int id;
    char name[40];
    char category[25];
    float price;
    int stock;
} Product;

typedef struct {
    int id;
    char name[40];
    float price;
    int quantity;
    float lineTotal;
} CartItem;
```

---

## 4. Deep Dive: Function-by-Function Explanation

1. **`void seedInventory()`**: Seeds 5 initial retail products.
2. **`void displayInventory()`**: Shows formatted table of product catalog and available stock.
3. **`void addToCart()`**:
   - Searches item by ID.
   - **Out-of-Stock / Quantity Guard**: Prevents adding more than available stock (`qty > stock`).
   - Merges duplicates: if an item is already in the cart, increases `quantity` and recalculates `lineTotal`.
   - **Deducts inventory stock**: Decrements `inventory[idx].stock -= qty`.
4. **`void viewCart()`**: Displays current cart contents with estimated subtotal.
5. **`void checkoutAndInvoice()`**:
   - Computes total subtotal.
   - Evaluates tiered discounts (5% or 10%).
   - Computes 8% sales tax on the discounted amount.
   - Formats and prints official Tax Invoice with sequential Invoice Number (`#INV-5001`).
   - Clears cart (`cartCount = 0`).
6. **`void addNewProduct()`**: Adds new SKU to store catalog with uniqueness verification.

---

## 5. Complex Concepts Explained

### 1. Merging Duplicate Cart Items
If a customer adds 2 milks, and later adds 3 more milks, a naive program creates two separate cart rows. This program searches existing cart entries:
```c
if (cart[i].id == id) {
    cart[i].quantity += qty;
    cart[i].lineTotal = cart[i].quantity * cart[i].price;
}
```
This keeps the invoice compact and professional.

### 2. Financial Precision Pipeline
$$\text{Subtotal} = \sum (\text{Qty} \times \text{Price})$$
$$\text{Taxable Amount} = \text{Subtotal} - \text{Discount}$$
$$\text{Final Total} = \text{Taxable Amount} + (\text{Taxable Amount} \times 0.08)$$

---

## 6. Teacher's Sabotage Guide (10 Bug Traps & Instant Fixes)

### 🪤 Trap 1: Tax Calculated on Undiscounted Subtotal
- **Teacher's edit**: `float salesTax = subtotal * TAX_RATE;`.
- **Symptom**: Customer is illegally taxed on money they were discounted!
- **Fix**: Calculate tax on `taxableAmount` (`subtotal - discountAmount`).

### 🪤 Trap 2: Selling More Than Inventory Stock
- **Teacher's edit**: Commenting out `if (qty > inventory[idx].stock)`.
- **Symptom**: Stock becomes negative (e.g. buying 50 chargers when only 10 exist).
- **Fix**: Enforce `qty <= inventory[idx].stock`.

### 🪤 Trap 3: Forgetting to Clear Cart After Checkout
- **Teacher's edit**: Commenting out `cartCount = 0;`.
- **Symptom**: Next customer inherits the previous customer's items in their cart!
- **Fix**: Set `cartCount = 0;` after receipt generation.

### 🪤 Trap 4: Inverting Discount Tiers
- **Teacher's edit**: Checking `>= 100` before `>= 250` with `if / else if`.
- **Symptom**: A $300 purchase matches `>= 100` first and only receives 5% instead of 10%!
- **Fix**: Always check higher discount thresholds first.

### 🪤 Trap 5: Missing Stock Deduction
- **Teacher's edit**: Commenting out `inventory[idx].stock -= qty;`.
- **Symptom**: Infinite inventory—stock never decreases upon sale.
- **Fix**: Deduct stock when adding to cart.

### 🪤 Trap 6: Negative Quantity Exploit
- **Teacher's edit**: Allowing `qty <= 0`.
- **Symptom**: Entering `-5` subtracts from bill, allowing customer to steal money!
- **Fix**: Strictly enforce `qty > 0`.

### 🪤 Trap 7: Line Total Integer Truncation
- **Teacher's edit**: `int lineTotal = qty * item.price;`.
- **Symptom**: Cents are truncated on every item.
- **Fix**: `lineTotal` must be `float`.

### 🪤 Trap 8: Missing `&` in Scanf
- **Teacher's edit**: `scanf("%d", qty)`.
- **Symptom**: Immediate crash / Segfault.
- **Fix**: Restore address-of operator `&qty`.

### 🪤 Trap 9: Array Out-of-Bounds in Cart
- **Teacher's edit**: Removing `if (cartCount >= MAX_CART)`.
- **Symptom**: Adding more than 20 items corrupts stack memory.
- **Fix**: Check `cartCount >= MAX_CART`.

### 🪤 Trap 10: Switch Fall-Through
- **Teacher's edit**: Removing `break;` after `case 2:`.
- **Symptom**: Adding to cart immediately executes `viewCart()`.
- **Fix**: Add `break;`.

---

## 7. Presentation Script (Word-for-Word)

1. **Introduction**:
   > *"Good morning Sir/Ma'am. Today I am presenting my C project: a **Supermarket POS & Tax Billing System**. It simulates a commercial checkout counter with real-time stock deduction, duplicate item merging, tiered promotional discounts, and automated tax invoicing."*
2. **Demo Walkthrough**:
   - Choose `1`: View catalog (point out Chargers cost $45, 10 units in stock).
   - Choose `2`: Add 3 Chargers ($135 total).
   - Choose `2`: Add 2 Wireless Mice ($50 total). Total subtotal is now $185.
   - Choose `3`: View cart (shows 2 items, $185 subtotal).
   - Choose `4`: Checkout!
     - Point out: Subtotal is $185 (> $100), so 5% discount ($9.25) is automatically applied!
     - Taxable amount ($175.75) has 8% tax ($14.06) added, yielding Final Payable: $189.81.
   - Choose `1`: Verify that inventory stock decreased from 10 to 7 chargers and 15 to 13 mice.
   - Choose `6`: Exit.

---

## 8. Teacher Viva Q&A

**Q: How does the system prevent stock over-selling?**
> **A**: *"When an item is added to the cart, the system checks `if (qty > inventory[idx].stock)`. If true, the transaction is rejected and stock remains untouched."*

**Q: Why is discount calculated before sales tax?**
> **A**: *"In commercial tax law, sales tax (GST/VAT) must be assessed only on the net amount paid by the customer after promotional deductions, not on pre-discount list prices."*
