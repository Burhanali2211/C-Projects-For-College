import java.util.ArrayList;
import java.util.Scanner;

/**
 * =========================================================================
 * RETAIL INVENTORY & STOCK VALUATION MANAGER (JAVA)
 * Developed by: Burhan Ali (https://github.com/Burhanali2211)
 * Inventory Control with Automated Reorder Level Alerts
 * =========================================================================
 */
class Item {
    private int id;
    private String name;
    private double unitPrice;
    private int quantity;
    private int reorderLevel;

    public Item(int id, String name, double unitPrice, int quantity, int reorderLevel) {
        this.id = id;
        this.name = name;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
        this.reorderLevel = reorderLevel;
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public double getUnitPrice() { return unitPrice; }
    public int getQuantity() { return quantity; }
    public int getReorderLevel() { return reorderLevel; }

    public double getTotalValue() {
        return quantity * unitPrice;
    }

    public void restock(int amount) {
        if (amount <= 0) {
            System.out.println(">> Invalid restock quantity!");
            return;
        }
        this.quantity += amount;
        System.out.println(">> Successfully restocked! New quantity for '" + name + "': " + quantity);
    }

    public boolean sell(int amount) {
        if (amount <= 0) {
            System.out.println(">> Invalid sale quantity!");
            return false;
        }
        if (amount > quantity) {
            System.out.println(">> Insufficient stock! Only " + quantity + " units available.");
            return false;
        }
        this.quantity -= amount;
        System.out.println(">> Sold " + amount + " units of '" + name + "' for $" + String.format("%.2f", amount * unitPrice));
        if (this.quantity <= this.reorderLevel) {
            System.out.println(">> ⚠️ WARNING: Stock has reached or dropped below reorder level (" + reorderLevel + ")!");
        }
        return true;
    }
}

public class InventoryManager {
    private static Scanner scanner = new Scanner(System.in);
    private static ArrayList<Item> inventory = new ArrayList<>();

    public static void seedInventory() {
        inventory.add(new Item(201, "Mechanical Keyboard", 65.00, 14, 5));
        inventory.add(new Item(202, "Full HD Monitor 24-inch", 140.00, 8, 3));
        inventory.add(new Item(203, "USB-C Hub Multi-port", 28.50, 4, 5)); // Below reorder level!
        inventory.add(new Item(204, "Gaming Mousepad XL", 15.00, 25, 8));
    }

    public static Item findItem(int id) {
        for (Item item : inventory) {
            if (item.getId() == id) {
                return item;
            }
        }
        return null;
    }

    public static void displayInventory() {
        System.out.println("\n=======================================================================================");
        System.out.println("                              STORE INVENTORY & VALUATION                              ");
        System.out.println("=======================================================================================");
        System.out.printf("%-6s | %-26s | %-10s | %-8s | %-12s | %-10s\n",
                "ID", "Item Name", "Price ($)", "Stock", "Total Value", "Status");
        System.out.println("---------------------------------------------------------------------------------------");

        double grandTotal = 0.0;
        for (Item it : inventory) {
            String status = (it.getQuantity() <= it.getReorderLevel()) ? "REORDER LOW" : "OPTIMAL";
            System.out.printf("%-6d | %-26s | $%-9.2f | %-8d | $%-11.2f | %-10s\n",
                    it.getId(),
                    it.getName(),
                    it.getUnitPrice(),
                    it.getQuantity(),
                    it.getTotalValue(),
                    status);
            grandTotal += it.getTotalValue();
        }
        System.out.println("=======================================================================================");
        System.out.println("Total Inventory Asset Value: $" + String.format("%.2f", grandTotal));
    }

    public static void main(String[] args) {
        seedInventory();

        int choice = 0;
        do {
            System.out.println("\n=======================================================");
            System.out.println("        RETAIL INVENTORY STOCK MANAGER (JAVA)          ");
            System.out.println("                Developed by Burhan Ali                ");
            System.out.println("=======================================================");
            System.out.println("1. View Full Inventory & Total Asset Value");
            System.out.println("2. Record Customer Sale (Stock Deduction)");
            System.out.println("3. Restock Product (Stock Increment)");
            System.out.println("4. Exit");
            System.out.println("=======================================================");
            System.out.print("Enter choice (1-4): ");

            if (!scanner.hasNextInt()) {
                scanner.next();
                continue;
            }
            choice = scanner.nextInt();

            switch (choice) {
                case 1:
                    displayInventory();
                    break;

                case 2:
                    System.out.print("Enter Product ID to sell: ");
                    int sellId = scanner.nextInt();
                    Item itSell = findItem(sellId);
                    if (itSell == null) {
                        System.out.println(">> Product ID not found!");
                        break;
                    }
                    System.out.print("Enter Quantity to sell: ");
                    int sellQty = scanner.nextInt();
                    itSell.sell(sellQty);
                    break;

                case 3:
                    System.out.print("Enter Product ID to restock: ");
                    int restockId = scanner.nextInt();
                    Item itRestock = findItem(restockId);
                    if (itRestock == null) {
                        System.out.println(">> Product ID not found!");
                        break;
                    }
                    System.out.print("Enter Quantity to add to stock: ");
                    int restockQty = scanner.nextInt();
                    itRestock.restock(restockQty);
                    break;

                case 4:
                    System.out.println("Exiting Inventory Manager. Good day!");
                    break;

                default:
                    System.out.println("Invalid option!");
            }
        } while (choice != 4);
    }
}
