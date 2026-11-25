import java.util.Scanner;

/**
 * =========================================================================
 * ELECTRICITY BOARD BILLING & SLAB TARIFF ENGINE (JAVA)
 * Developed by: Burhan Ali (https://github.com/Burhanali2211)
 * Real-world Tariff Calculation with Slab Progression
 * =========================================================================
 */
class BillCalculator {
    private String consumerName;
    private int consumerId;
    private String connectionType; // "Domestic" or "Commercial"
    private double unitsConsumed;
    private double energyCharges;
    private double fixedMeterCharge;
    private double electricityDuty; // 5% Govt Tax
    private double totalPayable;

    public BillCalculator(String consumerName, int consumerId, String connectionType, double unitsConsumed) {
        this.consumerName = consumerName;
        this.consumerId = consumerId;
        this.connectionType = connectionType;
        this.unitsConsumed = Math.max(0, unitsConsumed);
        computeBill();
    }

    private void computeBill() {
        boolean isCommercial = connectionType.equalsIgnoreCase("Commercial");
        double units = this.unitsConsumed;

        // Base fixed meter charge
        this.fixedMeterCharge = isCommercial ? 150.00 : 50.00;

        // Progressive Slab Tariff
        double energyCost = 0.0;
        if (units <= 100) {
            energyCost = units * (isCommercial ? 3.50 : 1.50);
        } else if (units <= 300) {
            energyCost = (100 * (isCommercial ? 3.50 : 1.50)) +
                         ((units - 100) * (isCommercial ? 5.50 : 2.50));
        } else {
            energyCost = (100 * (isCommercial ? 3.50 : 1.50)) +
                         (200 * (isCommercial ? 5.50 : 2.50)) +
                         ((units - 300) * (isCommercial ? 8.00 : 4.20));
        }

        this.energyCharges = energyCost;
        this.electricityDuty = (this.energyCharges + this.fixedMeterCharge) * 0.05; // 5% tax
        this.totalPayable = this.energyCharges + this.fixedMeterCharge + this.electricityDuty;
    }

    public void printInvoice() {
        System.out.println("\n=======================================================");
        System.out.println("           POWER DEVELOPMENT DEPARTMENT (PDD)          ");
        System.out.println("                   ELECTRICITY INVOICE                 ");
        System.out.println("=======================================================");
        System.out.println("  Consumer ID      : #" + consumerId);
        System.out.println("  Consumer Name    : " + consumerName);
        System.out.println("  Tariff Category  : " + connectionType.toUpperCase());
        System.out.println("  Units Consumed   : " + String.format("%.1f", unitsConsumed) + " kWh");
        System.out.println("-------------------------------------------------------");
        System.out.println("  1. Slab Energy Charges   : $" + String.format("%.2f", energyCharges));
        System.out.println("  2. Fixed Meter Rent      : $" + String.format("%.2f", fixedMeterCharge));
        System.out.println("  3. Electricity Duty (5%) : $" + String.format("%.2f", electricityDuty));
        System.out.println("-------------------------------------------------------");
        System.out.println("  TOTAL AMOUNT DUE         : $" + String.format("%.2f", totalPayable));
        System.out.println("=======================================================");
    }
}

public class ElectricityBilling {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.println("=======================================================");
        System.out.println("     ELECTRICITY BILLING & TARIFF SYSTEM (JAVA)        ");
        System.out.println("              Developed by Burhan Ali                  ");
        System.out.println("=======================================================");

        System.out.print("Enter Consumer Name: ");
        String name = scanner.nextLine().trim();

        System.out.print("Enter Consumer Account Number: ");
        int id = scanner.nextInt();

        System.out.println("\nSelect Connection Type:");
        System.out.println("1. Domestic (Household Tariff)");
        System.out.println("2. Commercial (Business Tariff)");
        System.out.print("Enter choice (1 or 2): ");
        int typeChoice = scanner.nextInt();
        String type = (typeChoice == 2) ? "Commercial" : "Domestic";

        System.out.print("Enter Total Units (kWh) Consumed this month: ");
        double units = scanner.nextDouble();

        BillCalculator bill = new BillCalculator(name, id, type, units);
        bill.printInvoice();

        scanner.close();
    }
}
