#include <stdio.h>

struct Account {
    int accountNumber;
    int pin;
    float balance;
};

int main() {
    struct Account accounts[50];
    int totalAccounts = 0;
    int loggedInIndex = -1;
    int choice, menuChoice;
    int accNum, pin, newPin, attemptsLeft, found, i;
    float amount;
    FILE *file;

    // Load accounts from accounts.txt (or create default account)
    file = fopen("accounts.txt", "r");
    if (file == NULL) {
        accounts[0].accountNumber = 100234;
        accounts[0].pin = 1234;
        accounts[0].balance = 5000.00;
        totalAccounts = 1;

        file = fopen("accounts.txt", "w");
        fprintf(file, "%d %d %.2f\n", accounts[0].accountNumber, accounts[0].pin, accounts[0].balance);
        fclose(file);
    } else {
        while (fscanf(file, "%d %d %f", &accNum, &pin, &amount) == 3) {
            accounts[totalAccounts].accountNumber = accNum;
            accounts[totalAccounts].pin = pin;
            accounts[totalAccounts].balance = amount;
            totalAccounts++;
        }
        fclose(file);
    }

    // Main Menu
    do {
        printf("\n=== CAMPUS BANK ===\n");
        printf("1. Login\n2. Create Account\n3. Exit\nChoice: ");
        scanf("%d", &choice);

        if (choice == 1) {
            printf("\nAccount Number: ");
            scanf("%d", &accNum);

            found = -1;
            for (i = 0; i < totalAccounts; i++) {
                if (accounts[i].accountNumber == accNum) {
                    found = i;
                    break;
                }
            }

            if (found == -1) {
                printf("Account not found!\n");
            } else {
                attemptsLeft = 3;
                loggedInIndex = -1;

                while (attemptsLeft > 0) {
                    printf("Enter PIN: ");
                    scanf("%d", &pin);

                    if (pin == accounts[found].pin) {
                        loggedInIndex = found;
                        break;
                    } else {
                        attemptsLeft--;
                        printf("Wrong PIN! Attempts left: %d\n", attemptsLeft);
                    }
                }

                if (loggedInIndex == -1) {
                    printf("Card locked!\n");
                } else {
                    // ATM Menu after login
                    do {
                        printf("\n--- MENU (Account %d) ---\n", accounts[loggedInIndex].accountNumber);
                        printf("1. Balance\n2. Deposit\n3. Withdraw\n4. Change PIN\n5. Add New Account\n6. Logout\nChoice: ");
                        scanf("%d", &menuChoice);

                        if (menuChoice == 1) {
                            printf("Balance: $%.2f\n", accounts[loggedInIndex].balance);
                        } else if (menuChoice == 2) {
                            printf("Deposit amount: $");
                            scanf("%f", &amount);
                            if (amount > 0) {
                                accounts[loggedInIndex].balance += amount;
                                file = fopen("accounts.txt", "w");
                                for (i = 0; i < totalAccounts; i++) {
                                    fprintf(file, "%d %d %.2f\n", accounts[i].accountNumber, accounts[i].pin, accounts[i].balance);
                                }
                                fclose(file);
                                printf("New Balance: $%.2f\n", accounts[loggedInIndex].balance);
                            } else {
                                printf("Invalid amount!\n");
                            }
                        } else if (menuChoice == 3) {
                            printf("Withdraw amount: $");
                            scanf("%f", &amount);
                            if (amount > 0 && amount <= accounts[loggedInIndex].balance) {
                                accounts[loggedInIndex].balance -= amount;
                                file = fopen("accounts.txt", "w");
                                for (i = 0; i < totalAccounts; i++) {
                                    fprintf(file, "%d %d %.2f\n", accounts[i].accountNumber, accounts[i].pin, accounts[i].balance);
                                }
                                fclose(file);
                                printf("Remaining: $%.2f\n", accounts[loggedInIndex].balance);
                            } else {
                                printf("Invalid or insufficient balance!\n");
                            }
                        } else if (menuChoice == 4) {
                            printf("New 4-digit PIN: ");
                            scanf("%d", &newPin);
                            if (newPin >= 1000 && newPin <= 9999) {
                                accounts[loggedInIndex].pin = newPin;
                                file = fopen("accounts.txt", "w");
                                for (i = 0; i < totalAccounts; i++) {
                                    fprintf(file, "%d %d %.2f\n", accounts[i].accountNumber, accounts[i].pin, accounts[i].balance);
                                }
                                fclose(file);
                                printf("PIN updated!\n");
                            } else {
                                printf("PIN must be 4 digits!\n");
                            }
                        } else if (menuChoice == 5) {
                            if (totalAccounts >= 50) {
                                printf("Maximum account limit reached!\n");
                            } else {
                                printf("\nNew Account Number: ");
                                scanf("%d", &accNum);

                                found = -1;
                                for (i = 0; i < totalAccounts; i++) {
                                    if (accounts[i].accountNumber == accNum) {
                                        found = i;
                                        break;
                                    }
                                }

                                if (found != -1) {
                                    printf("Account already exists!\n");
                                } else {
                                    printf("Set 4-digit PIN: ");
                                    scanf("%d", &pin);
                                    printf("Initial Deposit: $");
                                    scanf("%f", &amount);

                                    accounts[totalAccounts].accountNumber = accNum;
                                    accounts[totalAccounts].pin = pin;
                                    accounts[totalAccounts].balance = amount;
                                    totalAccounts++;

                                    file = fopen("accounts.txt", "w");
                                    for (i = 0; i < totalAccounts; i++) {
                                        fprintf(file, "%d %d %.2f\n", accounts[i].accountNumber, accounts[i].pin, accounts[i].balance);
                                    }
                                    fclose(file);
                                    printf("Account created!\n");
                                }
                            }
                        } else if (menuChoice == 6) {
                            loggedInIndex = -1;
                            printf("Logged out successfully!\n");
                        } else {
                            printf("Invalid choice!\n");
                        }
                    } while (menuChoice != 6);
                }
            }
        } else if (choice == 2) {
            if (totalAccounts >= 50) {
                printf("Maximum account limit reached!\n");
            } else {
                printf("\nNew Account Number: ");
                scanf("%d", &accNum);

                found = -1;
                for (i = 0; i < totalAccounts; i++) {
                    if (accounts[i].accountNumber == accNum) {
                        found = i;
                        break;
                    }
                }

                if (found != -1) {
                    printf("Account already exists!\n");
                } else {
                    printf("Set 4-digit PIN: ");
                    scanf("%d", &pin);
                    printf("Initial Deposit: $");
                    scanf("%f", &amount);

                    accounts[totalAccounts].accountNumber = accNum;
                    accounts[totalAccounts].pin = pin;
                    accounts[totalAccounts].balance = amount;
                    totalAccounts++;

                    file = fopen("accounts.txt", "w");
                    for (i = 0; i < totalAccounts; i++) {
                        fprintf(file, "%d %d %.2f\n", accounts[i].accountNumber, accounts[i].pin, accounts[i].balance);
                    }
                    fclose(file);
                    printf("Account created!\n");
                }
            }
        } else if (choice == 3) {
            printf("Thank you for banking with us!\n");
        } else {
            printf("Invalid choice!\n");
        }
    } while (choice != 3);

    return 0;
}
