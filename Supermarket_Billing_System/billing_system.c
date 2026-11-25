#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_PRODUCTS 30
#define MAX_CART 20
#define TAX_RATE 0.08f // 8% Sales Tax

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

Product inventory[MAX_PRODUCTS];
int productCount = 0;

CartItem cart[MAX_CART];
int cartCount = 0;
int invoiceNumber = 5001;

void clearBuffer() {
    while (getchar() != '\n');
}

void seedInventory() {
    inventory[0].id = 101;
    strcpy(inventory[0].name, "Fresh Milk (1L)");
    strcpy(inventory[0].category, "Dairy");
    inventory[0].price = 3.50f;
    inventory[0].stock = 40;

    inventory[1].id = 102;
    strcpy(inventory[1].name, "Whole Wheat Bread");
    strcpy(inventory[1].category, "Bakery");
    inventory[1].price = 2.80f;
    inventory[1].stock = 25;

    inventory[2].id = 103;
    strcpy(inventory[2].name, "Organic Eggs (Dozen)");
    strcpy(inventory[2].category, "Dairy");
    inventory[2].price = 4.20f;
    inventory[2].stock = 30;

    inventory[3].id = 104;
    strcpy(inventory[3].name, "Wireless Mouse");
    strcpy(inventory[3].category, "Electronics");
    inventory[3].price = 25.00f;
    inventory[3].stock = 15;

    inventory[4].id = 105;
    strcpy(inventory[4].name, "USB-C Fast Charger");
    strcpy(inventory[4].category, "Electronics");
    inventory[4].price = 45.00f;
    inventory[4].stock = 10;

    productCount = 5;
}

int findProductIndex(int id) {
    for (int i = 0; i < productCount; i++) {
        if (inventory[i].id == id) {
            return i;
        }
    }
    return -1;
}

void displayInventory() {
    if (productCount == 0) {
        printf("\n>> Store Inventory is empty.\n");
        return;
    }

    printf("\n===============================================================================\n");
    printf("                           SUPERMARKET PRODUCT CATALOG                         \n");
    printf("===============================================================================\n");
    printf("%-6s | %-24s | %-15s | %-10s | %-8s\n",
           "ID", "Product Name", "Category", "Price ($)", "In Stock");
    printf("-------------------------------------------------------------------------------\n");

    for (int i = 0; i < productCount; i++) {
        printf("%-6d | %-24s | %-15s | $%-9.2f | %-8d\n",
               inventory[i].id,
               inventory[i].name,
               inventory[i].category,
               inventory[i].price,
               inventory[i].stock);
    }
    printf("===============================================================================\n");
}

void addToCart() {
    if (cartCount >= MAX_CART) {
        printf("\n>> Cart is full! Please checkout or remove items.\n");
        return;
    }

    int id, qty;
    printf("\n--- ADD ITEM TO SHOPPING CART ---\n");
    printf("Enter Product ID: ");
    if (scanf("%d", &id) != 1) {
        clearBuffer();
        printf(">> Invalid ID!\n");
        return;
    }

    int idx = findProductIndex(id);
    if (idx == -1) {
        printf(">> Product with ID %d not found in inventory.\n", id);
        return;
    }

    printf("Selected: %s | Unit Price: $%.2f | Stock Available: %d\n", 
           inventory[idx].name, inventory[idx].price, inventory[idx].stock);

    if (inventory[idx].stock <= 0) {
        printf(">> Sorry! This item is currently OUT OF STOCK.\n");
        return;
    }

    printf("Enter Quantity to Buy: ");
    if (scanf("%d", &qty) != 1 || qty <= 0) {
        clearBuffer();
        printf(">> Invalid quantity! Must be at least 1.\n");
        return;
    }

    if (qty > inventory[idx].stock) {
        printf(">> Insufficient stock! Only %d units available.\n", inventory[idx].stock);
        return;
    }

    // Check if item is already in cart, if so, increase quantity
    int existingCartIdx = -1;
    for (int i = 0; i < cartCount; i++) {
        if (cart[i].id == id) {
            existingCartIdx = i;
            break;
        }
    }

    if (existingCartIdx != -1) {
        cart[existingCartIdx].quantity += qty;
        cart[existingCartIdx].lineTotal = cart[existingCartIdx].quantity * cart[existingCartIdx].price;
    } else {
        CartItem item;
        item.id = id;
        strcpy(item.name, inventory[idx].name);
        item.price = inventory[idx].price;
        item.quantity = qty;
        item.lineTotal = qty * item.price;
        cart[cartCount++] = item;
    }

    // Deduct stock
    inventory[idx].stock -= qty;

    printf(">> Successfully added %d x '%s' to cart! (Line Total: $%.2f)\n", 
           qty, inventory[idx].name, qty * inventory[idx].price);
}

void viewCart() {
    if (cartCount == 0) {
        printf("\n>> Your shopping cart is empty.\n");
        return;
    }

    float subtotal = 0.0f;
    printf("\n=======================================================================\n");
    printf("                            SHOPPING CART                              \n");
    printf("=======================================================================\n");
    printf("%-4s | %-24s | %-10s | %-8s | %-10s\n",
           "No.", "Item Name", "Unit Price", "Quantity", "Total ($)");
    printf("-----------------------------------------------------------------------\n");

    for (int i = 0; i < cartCount; i++) {
        printf("%-4d | %-24s | $%-9.2f | %-8d | $%-9.2f\n",
               i + 1,
               cart[i].name,
               cart[i].price,
               cart[i].quantity,
               cart[i].lineTotal);
        subtotal += cart[i].lineTotal;
    }
    printf("-----------------------------------------------------------------------\n");
    printf("Estimated Subtotal: $%.2f\n", subtotal);
    printf("=======================================================================\n");
}

void checkoutAndInvoice() {
    if (cartCount == 0) {
        printf("\n>> Cart is empty! Add products before checking out.\n");
        return;
    }

    float subtotal = 0.0f;
    for (int i = 0; i < cartCount; i++) {
        subtotal += cart[i].lineTotal;
    }

    // Tiered Discount Calculation
    float discountPercent = 0.0f;
    if (subtotal >= 250.0f) {
        discountPercent = 0.10f; // 10% discount
    } else if (subtotal >= 100.0f) {
        discountPercent = 0.05f; // 5% discount
    }

    float discountAmount = subtotal * discountPercent;
    float taxableAmount = subtotal - discountAmount;
    float salesTax = taxableAmount * TAX_RATE;
    float grandTotal = taxableAmount + salesTax;

    printf("\n=======================================================================\n");
    printf("                      METRO FRESH SUPERMARKET                          \n");
    printf("                       TAX INVOICE & RECEIPT                           \n");
    printf("=======================================================================\n");
    printf("  Invoice Number : #INV-%d\n", invoiceNumber++);
    printf("  Customer Type  : Retail Customer\n");
    printf("-----------------------------------------------------------------------\n");
    printf("%-4s | %-24s | %-10s | %-5s | %-10s\n", 
           "No.", "Item Description", "Unit Price", "Qty", "Amount");
    printf("-----------------------------------------------------------------------\n");

    for (int i = 0; i < cartCount; i++) {
        printf("%-4d | %-24s | $%-9.2f | %-5d | $%-9.2f\n",
               i + 1,
               cart[i].name,
               cart[i].price,
               cart[i].quantity,
               cart[i].lineTotal);
    }

    printf("=======================================================================\n");
    printf("  Subtotal                 : $%.2f\n", subtotal);
    if (discountAmount > 0.0f) {
        printf("  Tier Discount (%.0f%% OFF) : -$%.2f\n", discountPercent * 100, discountAmount);
    } else {
        printf("  Tier Discount (0%%)       : $0.00 (Spend >$100 for 5%% OFF)\n");
    }
    printf("  Taxable Amount           : $%.2f\n", taxableAmount);
    printf("  Sales Tax (GST/VAT 8%%)   : +$%.2f\n", salesTax);
    printf("-----------------------------------------------------------------------\n");
    printf("  FINAL PAYABLE TOTAL      : $%.2f\n", grandTotal);
    printf("=======================================================================\n");

    // Empty cart after checkout
    cartCount = 0;
    printf(">> Payment recorded! Cart cleared. Thank you for shopping with us!\n");
}

void addNewProduct() {
    if (productCount >= MAX_PRODUCTS) {
        printf("\n>> Inventory capacity full!\n");
        return;
    }

    Product p;
    printf("\n--- ADD NEW PRODUCT TO INVENTORY ---\n");
    printf("Enter Product ID: ");
    if (scanf("%d", &p.id) != 1 || p.id <= 0) {
        clearBuffer();
        printf(">> Invalid ID!\n");
        return;
    }

    if (findProductIndex(p.id) != -1) {
        printf(">> Error: Product ID %d already exists!\n", p.id);
        return;
    }

    clearBuffer();
    printf("Enter Product Name: ");
    fgets(p.name, sizeof(p.name), stdin);
    p.name[strcspn(p.name, "\n")] = '\0';

    printf("Enter Category (Dairy, Bakery, Electronics, etc.): ");
    fgets(p.category, sizeof(p.category), stdin);
    p.category[strcspn(p.category, "\n")] = '\0';

    printf("Enter Unit Price ($): ");
    if (scanf("%f", &p.price) != 1 || p.price <= 0.0f) {
        clearBuffer();
        printf(">> Invalid price!\n");
        return;
    }

    printf("Enter Initial Stock Quantity: ");
    if (scanf("%d", &p.stock) != 1 || p.stock < 0) {
        clearBuffer();
        printf(">> Invalid stock quantity!\n");
        return;
    }

    inventory[productCount++] = p;
    printf(">> Product '%s' added to store inventory successfully!\n", p.name);
}

int main() {
    seedInventory();

    int choice;
    do {
        printf("\n=========================================\n");
        printf("      SUPERMARKET BILLING & POS SYSTEM   \n");
        printf("=========================================\n");
        printf("1. View Product Catalog & Prices\n");
        printf("2. Add Item to Shopping Cart\n");
        printf("3. View Shopping Cart\n");
        printf("4. Checkout & Generate Tax Invoice\n");
        printf("5. Add New Product to Inventory\n");
        printf("6. Exit System\n");
        printf("=========================================\n");
        printf("Enter your choice (1-6): ");

        if (scanf("%d", &choice) != 1) {
            clearBuffer();
            printf(">> Invalid input! Please enter a number between 1 and 6.\n");
            continue;
        }

        switch (choice) {
            case 1:
                displayInventory();
                break;
            case 2:
                addToCart();
                break;
            case 3:
                viewCart();
                break;
            case 4:
                checkoutAndInvoice();
                break;
            case 5:
                addNewProduct();
                break;
            case 6:
                printf("\nExiting POS System. Have a productive day!\n");
                break;
            default:
                printf("\n>> Option out of range! Please choose 1 to 6.\n");
        }

    } while (choice != 6);

    return 0;
}
