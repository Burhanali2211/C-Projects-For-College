import java.util.ArrayList;
import java.util.Scanner;

/**
 * =========================================================================
 * CAMPUS BANK MANAGEMENT & ATM SIMULATOR IN JAVA
 * Developed by: Burhan Ali (https://github.com/Burhanali2211)
 * Object-Oriented Programming (OOP) Demonstration for College Presentations
 * =========================================================================
 */
class Account {
    private int accountNumber;
    private int pin;
    private double balance;
    private ArrayList<String> transactionHistory;

    public Account(int accountNumber, int pin, double initialBalance) {
        this.accountNumber = accountNumber;
        this.pin = pin;
        this.balance = initialBalance;
        this.transactionHistory = new ArrayList<>();
        this.transactionHistory.add("Account opened with initial balance: $" + String.format("%.2f", initialBalance));
    }

    public int getAccountNumber() {
        return accountNumber;
    }

    public boolean validatePin(int inputPin) {
        return this.pin == inputPin;
    }

    public void updatePin(int newPin) {
        this.pin = newPin;
        this.transactionHistory.add("Security PIN updated successfully.");
    }

    public double getBalance() {
        return balance;
    }

    public void deposit(double amount) {
        if (amount <= 0) {
            System.out.println(">> Error: Deposit amount must be positive!");
            return;
        }
        balance += amount;
        String record = "Deposited: +$" + String.format("%.2f", amount) + " | Balance: $" + String.format("%.2f", balance);
        transactionHistory.add(record);
        System.out.println(">> Success! Deposited $" + String.format("%.2f", amount));
        System.out.println(">> Updated Balance: $" + String.format("%.2f", balance));
    }

    public boolean withdraw(double amount) {
        if (amount <= 0) {
            System.out.println(">> Error: Withdrawal amount must be positive!");
            return false;
        }
        if (amount > balance) {
            System.out.println(">> Transaction Failed! Insufficient balance.");
            System.out.println(">> Available funds: $" + String.format("%.2f", balance));
            return false;
        }
        balance -= amount;
        String record = "Withdrew: -$" + String.format("%.2f", amount) + " | Balance: $" + String.format("%.2f", balance);
        transactionHistory.add(record);
        System.out.println(">> Please collect your cash: $" + String.format("%.2f", amount));
        System.out.println(">> Remaining Balance: $" + String.format("%.2f", balance));
        return true;
    }

    public void printMiniStatement() {
        System.out.println("\n=======================================================");
        System.out.println("                 ACCOUNT MINI-STATEMENT                ");
        System.out.println("=======================================================");
        System.out.println("Account Number : " + accountNumber);
        System.out.println("Current Balance: $" + String.format("%.2f", balance));
        System.out.println("Recent Activity Log:");
        for (int i = 0; i < transactionHistory.size(); i++) {
            System.out.println(" [" + (i + 1) + "] " + transactionHistory.get(i));
        }
        System.out.println("=======================================================");
    }
}

public class BankATM {
    private static Scanner scanner = new Scanner(System.in);
    private static Account userAccount = new Account(100234, 1234, 5000.00);

    public static boolean login() {
        int attempts = 3;
        System.out.println("=======================================================");
        System.out.println("              WELCOME TO CAMPUS JAVA BANK              ");
        System.out.println("                 Developed by Burhan Ali               ");
        System.out.println("=======================================================");

        while (attempts > 0) {
            System.out.print("Enter your 4-digit PIN: ");
            if (!scanner.hasNextInt()) {
                scanner.next(); // Clear non-integer input
                System.out.println(">> Invalid input! Please enter numbers only.\n");
                continue;
            }

            int enteredPin = scanner.nextInt();
            if (userAccount.validatePin(enteredPin)) {
                System.out.println(">> Login successful! Welcome to your dashboard.\n");
                return true;
            } else {
                attempts--;
                System.out.println(">> Incorrect PIN! Attempts remaining: " + attempts + "\n");
            }
        }

        System.out.println(">> Too many incorrect attempts. Account locked for security!");
        return false;
    }

    public static void main(String[] args) {
        if (!login()) {
            return; // Terminate if PIN verification fails
        }

        int choice = 0;
        do {
            System.out.println("\n=======================================================");
            System.out.println("                      MAIN MENU                        ");
            System.out.println("=======================================================");
            System.out.println("1. Check Balance");
            System.out.println("2. Deposit Money");
            System.out.println("3. Withdraw Money");
            System.out.println("4. Mini-Statement (Audit Trail)");
            System.out.println("5. Change PIN");
            System.out.println("6. Exit");
            System.out.println("=======================================================");
            System.out.print("Enter your choice (1-6): ");

            if (!scanner.hasNextInt()) {
                scanner.next(); // Flush invalid input
                System.out.println(">> Invalid choice! Please enter a number between 1 and 6.");
                continue;
            }

            choice = scanner.nextInt();
            switch (choice) {
                case 1:
                    System.out.println("\n-------------------------------------------------------");
                    System.out.println("Account Number : " + userAccount.getAccountNumber());
                    System.out.println("Current Balance: $" + String.format("%.2f", userAccount.getBalance()));
                    System.out.println("-------------------------------------------------------");
                    break;

                case 2:
                    System.out.print("\nEnter amount to deposit: $");
                    if (scanner.hasNextDouble()) {
                        double depAmount = scanner.nextDouble();
                        userAccount.deposit(depAmount);
                    } else {
                        scanner.next();
                        System.out.println(">> Invalid amount!");
                    }
                    break;

                case 3:
                    System.out.print("\nEnter amount to withdraw: $");
                    if (scanner.hasNextDouble()) {
                        double withAmount = scanner.nextDouble();
                        userAccount.withdraw(withAmount);
                    } else {
                        scanner.next();
                        System.out.println(">> Invalid amount!");
                    }
                    break;

                case 4:
                    userAccount.printMiniStatement();
                    break;

                case 5:
                    System.out.print("\nEnter current PIN: ");
                    int oldPin = scanner.nextInt();
                    if (!userAccount.validatePin(oldPin)) {
                        System.out.println(">> Security verification failed! Incorrect current PIN.");
                        break;
                    }
                    System.out.print("Enter new 4-digit PIN (1000-9999): ");
                    int newPin = scanner.nextInt();
                    if (newPin < 1000 || newPin > 9999) {
                        System.out.println(">> Invalid PIN! Must be a 4-digit number.");
                        break;
                    }
                    System.out.print("Confirm new 4-digit PIN: ");
                    int confirmPin = scanner.nextInt();
                    if (newPin == confirmPin) {
                        userAccount.updatePin(newPin);
                        System.out.println(">> PIN successfully updated!");
                    } else {
                        System.out.println(">> PIN confirmation mismatch! PIN unchanged.");
                    }
                    break;

                case 6:
                    System.out.println("\nThank you for banking with Campus Bank. Have a great day!");
                    break;

                default:
                    System.out.println(">> Option out of range! Please choose between 1 and 6.");
            }
        } while (choice != 6);
    }
}
