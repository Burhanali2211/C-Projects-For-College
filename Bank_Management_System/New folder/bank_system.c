#include <stdio.h>

int main() {
    // 1. Default account details
    int accountNumber = 221188, pin = 1234;
    float balance = 5000.00, amount;
    int choice, menuChoice, enteredAcc, enteredPin, newPin, attemptsLeft, loggedIn;

    // 2. Main welcome loop
    do {
        printf("\n=== CAMPUS BANK ===\n1. Login\n2. Exit\nChoice: ");
        scanf("%d", &choice);

        if (choice == 1) {
            printf("\nAccount Number: ");
            scanf("%d", &enteredAcc);

            if (enteredAcc != accountNumber) {
                printf("Account not found!\n");
                continue;
            }

            // 3. PIN verification (maximum 3 attempts)
            attemptsLeft = 3;
            loggedIn = 0;
            while (attemptsLeft > 0) {
                printf("Enter PIN: ");
                scanf("%d", &enteredPin);

                if (enteredPin == pin) {
                    loggedIn = 1;
                    break;
                }
                attemptsLeft--;
                printf("Wrong PIN! Attempts left: %d\n", attemptsLeft);
            }

            if (!loggedIn) {
                printf("Card locked!\n");
                continue;
            }

            // 4. Logged-in banking menu
            do {
                printf("\n--- MENU (Account %d) ---\n", accountNumber);
                printf("1. Balance\n2. Deposit\n3. Withdraw\n4. Change PIN\n5. Logout\nChoice: ");
                scanf("%d", &menuChoice);

                if (menuChoice == 1) {
                    printf("Balance: $%.2f\n", balance);
                } else if (menuChoice == 2) {
                    printf("Deposit amount: $");
                    scanf("%f", &amount);
                    if (amount > 0) {
                        balance += amount;
                        printf("New Balance: $%.2f\n", balance);
                    } else {
                        printf("Invalid amount!\n");
                    }
                } else if (menuChoice == 3) {
                    printf("Withdraw amount: $");
                    scanf("%f", &amount);
                    if (amount > 0 && amount <= balance) {
                        balance -= amount;
                        printf("Remaining: $%.2f\n", balance);
                    } else {
                        printf("Invalid or insufficient balance!\n");
                    }
                } else if (menuChoice == 4) {
                    printf("New 4-digit PIN: ");
                    scanf("%d", &newPin);
                    if (newPin >= 1000 && newPin <= 9999) {
                        pin = newPin;
                        printf("PIN updated!\n");
                    } else {
                        printf("PIN must be 4 digits!\n");
                    }
                } else if (menuChoice == 5) {
                    printf("Logged out!\n");
                } else {
                    printf("Invalid choice!\n");
                }
            } while (menuChoice != 5);

        } else if (choice == 2) {
            printf("Thank you for banking with us!\n");
        } else {
            printf("Invalid choice!\n");
        }
    } while (choice != 2);

    return 0;
}
