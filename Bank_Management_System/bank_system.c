#include <stdio.h>
#include <stdlib.h>

// Initial account details
int accountNumber = 100234;
int pin = 1234;
float balance = 5000.00;

// Function to verify user PIN before entering the system
int verifyPin() {
    int enteredPin;
    int attempts = 3;

    printf("=========================================\n");
    printf("         WELCOME TO CAMPUS BANK          \n");
    printf("=========================================\n");

    while (attempts > 0) {
        printf("Enter your 4-digit PIN: ");
        if (scanf("%d", &enteredPin) != 1) {
            while (getchar() != '\n'); // clear invalid characters
            printf("Invalid input! Please enter numbers only.\n\n");
            continue;
        }

        if (enteredPin == pin) {
            printf("\n>> Login successful! Welcome.\n");
            return 1; // PIN is correct
        } else {
            attempts--;
            printf(">> Incorrect PIN! Attempts remaining: %d\n\n", attempts);
        }
    }

    printf(">> Too many incorrect attempts. Card locked for security!\n");
    return 0; // Failed login
}

// Function to check current balance
void checkBalance() {
    printf("\n-----------------------------------------\n");
    printf("Account Number: %d\n", accountNumber);
    printf("Current Balance: $%.2f\n", balance);
    printf("-----------------------------------------\n");
}

// Function to deposit money
void depositMoney() {
    float amount;
    printf("\nEnter amount to deposit: $");
    if (scanf("%f", &amount) != 1 || amount <= 0) {
        while (getchar() != '\n');
        printf(">> Invalid deposit amount! Transaction cancelled.\n");
        return;
    }

    balance = balance + amount;
    printf(">> Successfully deposited $%.2f\n", amount);
    printf(">> New Balance: $%.2f\n", balance);
}

// Function to withdraw money
void withdrawMoney() {
    float amount;
    printf("\nEnter amount to withdraw: $");
    if (scanf("%f", &amount) != 1 || amount <= 0) {
        while (getchar() != '\n');
        printf(">> Invalid withdrawal amount! Transaction cancelled.\n");
        return;
    }

    // Check if sufficient funds are available
    if (amount > balance) {
        printf(">> Transaction Failed! Insufficient funds.\n");
        printf(">> Your available balance is only $%.2f\n", balance);
    } else {
        balance = balance - amount;
        printf(">> Please collect your cash: $%.2f\n", amount);
        printf(">> Remaining Balance: $%.2f\n", balance);
    }
}

// Function to change the account PIN
void changePin() {
    int oldPin, newPin, confirmPin;

    printf("\nEnter current PIN: ");
    scanf("%d", &oldPin);

    if (oldPin != pin) {
        printf(">> Incorrect current PIN! Security verification failed.\n");
        return;
    }

    printf("Enter new 4-digit PIN: ");
    scanf("%d", &newPin);

    if (newPin < 1000 || newPin > 9999) {
        printf(">> PIN must be a 4-digit number (1000 - 9999)!\n");
        return;
    }

    printf("Confirm new 4-digit PIN: ");
    scanf("%d", &confirmPin);

    if (newPin == confirmPin) {
        pin = newPin;
        printf(">> PIN successfully updated! Use your new PIN next time.\n");
    } else {
        printf(">> PIN confirmation does not match! PIN unchanged.\n");
    }
}

// Function to display full account summary / mini-statement
void displaySummary() {
    printf("\n=========================================\n");
    printf("             ACCOUNT SUMMARY             \n");
    printf("=========================================\n");
    printf("  Bank Name      : Campus National Bank  \n");
    printf("  Account Number : %d                 \n", accountNumber);
    printf("  Account Type   : Savings Account       \n");
    printf("  Total Balance  : $%.2f                 \n", balance);
    printf("  Account Status : Active                \n");
    printf("=========================================\n");
}

int main() {
    // First, ask user to log in with PIN
    if (!verifyPin()) {
        return 0; // Exit if PIN attempts run out
    }

    int choice;
    do {
        printf("\n=========================================\n");
        printf("               MAIN MENU                 \n");
        printf("=========================================\n");
        printf("1. Check Balance\n");
        printf("2. Deposit Money\n");
        printf("3. Withdraw Money\n");
        printf("4. Change PIN\n");
        printf("5. View Account Summary\n");
        printf("6. Exit\n");
        printf("=========================================\n");
        printf("Enter your choice (1-6): ");

        if (scanf("%d", &choice) != 1) {
            while (getchar() != '\n'); // clear invalid character input
            printf(">> Invalid choice! Please enter a number between 1 and 6.\n");
            continue;
        }

        switch (choice) {
            case 1:
                checkBalance();
                break;
            case 2:
                depositMoney();
                break;
            case 3:
                withdrawMoney();
                break;
            case 4:
                changePin();
                break;
            case 5:
                displaySummary();
                break;
            case 6:
                printf("\nThank you for banking with us. Have a nice day!\n");
                break;
            default:
                printf("\n>> Option out of range! Please choose between 1 and 6.\n");
        }

    } while (choice != 6);

    return 0;
}
