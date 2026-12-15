#include <stdio.h>
#include <stdlib.h>
#include <time.h>

struct Account {
    int number, pin;
    float balance;
};

int main() {
    struct Account accounts[50];
    int total = 0, user = -1, choice, number, pin;
    float money;

    srand(time(0));

    do {
        printf("\n1.Login 2.New Account 3.Exit\nChoice: ");
        scanf("%d", &choice);

        if (choice == 1) {
            printf("\nAccount Number: ");
            scanf("%d", &number);
            printf("PIN: ");
            scanf("%d", &pin);

            user = -1;
            for (int i = 0; i < total; i++) {
                if (accounts[i].number == number && accounts[i].pin == pin) {
                    user = i;
                }
            }

            if (user == -1) {
                printf("Not found!\n");
            } else {
                do {
                    printf("\n1.Balance 2.Deposit 3.Withdraw 4.Logout\nChoice: ");
                    scanf("%d", &choice);

                    if (choice == 1) {
                        printf("Balance: %.2f\n", accounts[user].balance);
                    } else if (choice == 2) {
                        printf("Amount: ");
                        scanf("%f", &money);
                        accounts[user].balance = accounts[user].balance + money;
                    } else if (choice == 3) {
                        printf("Amount: ");
                        scanf("%f", &money);
                        accounts[user].balance = accounts[user].balance - money;
                    }
                } while (choice != 4);
                choice = 0;
            }
        } else if (choice == 2) {
            accounts[total].number = 10000 + rand() % 90000;
            printf("\nYour Account Number: %d\n", accounts[total].number);
            printf("PIN: ");
            scanf("%d", &accounts[total].pin);
            printf("Balance: ");
            scanf("%f", &accounts[total].balance);
            total++;
            printf("Account added!\n");
        }
    } while (choice != 3);

    return 0;
}
