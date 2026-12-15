#include <stdio.h>

int main() {

    int accountNumbers[5], pins[5], total = 0;
    float balances[5], amount;
    int choice, menuChoice, enteredAcc, enteredPin, newPin, attemptsLeft, loggedIn, idx;


    do {
        printf("\n=== CAMPUS BANK ===\n1. Login\n2. New Account\n3. Exit\nChoice: ");
        scanf("%d", &choice);

        if (choice == 1) {
            printf("\nAccount Number: ");
            scanf("%d", &enteredAcc);

            idx = -1;
            for (int i = 0; i < total; i++) {
                if (accountNumbers[i] == enteredAcc) { idx = i; break; }
            }
            if (idx == -1) { printf("Account not found!\n"); continue; }


            attemptsLeft = 3;
            loggedIn = 0;
            while (attemptsLeft > 0) {
                printf("Enter PIN: ");
                scanf("%d", &enteredPin);
                if (enteredPin == pins[idx]) { loggedIn = 1; break; }
                attemptsLeft--;
                printf("Wrong PIN! Attempts left: %d\n", attemptsLeft);
            }
            if (!loggedIn) { printf("Card locked!\n"); continue; }

            do {
                printf("\n--- MENU (Account %d) ---\n", accountNumbers[idx]);
                printf("1. Balance\n2. Deposit\n3. Withdraw\n4. Change PIN\n5. Logout\nChoice: ");
                scanf("%d", &menuChoice);

                if (menuChoice == 1) {
                    printf("Balance: $%.2f\n", balances[idx]);
                } else if (menuChoice == 2) {
                    printf("Deposit amount: $");
                    scanf("%f", &amount);
                    if (amount > 0) {
                        balances[idx] += amount;
                        printf("New Balance: $%.2f\n", balances[idx]);
                    } else printf("Invalid amount!\n");
                } else if (menuChoice == 3) {
                    printf("Withdraw amount: $");
                    scanf("%f", &amount);
                    if (amount > 0 && amount <= balances[idx]) {
                        balances[idx] -= amount;
                        printf("Remaining: $%.2f\n", balances[idx]);
                    } else printf("Invalid or insufficient balance!\n");
                } else if (menuChoice == 4) {
                    printf("New 4-digit PIN: ");
                    scanf("%d", &newPin);
                    if (newPin >= 1000 && newPin <= 9999) {
                        pins[idx] = newPin;
                        printf("PIN updated!\n");
                    } else printf("PIN must be 4 digits!\n");
                } else if (menuChoice == 5) {
                    printf("Logged out!\n");
                } else printf("Invalid choice!\n");
            } while (menuChoice != 5);

        } else if (choice == 2) {
            
            if (total >= 5) { printf("Bank is full!\n"); continue; }
            accountNumbers[total] = 221188 + total;
            printf("\nYour New Account Number: %d\n", accountNumbers[total]);
            printf("Set 4-digit PIN: ");
            scanf("%d", &newPin);
            if (newPin < 1000 || newPin > 9999) { printf("PIN must be 4 digits!\n"); continue; }
            printf("Initial Deposit: $");
            scanf("%f", &amount);
            if (amount < 0) { printf("Invalid amount!\n"); continue; }

            pins[total] = newPin;
            balances[total] = amount;
            total++;
            printf("Account created!\n");
        } else if (choice == 3) {
            printf("Thank you for banking with us!\n");
        } else {
            printf("Invalid choice!\n");
        }
    } while (choice != 3);

    return 0;
}
