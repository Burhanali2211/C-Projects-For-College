#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    int secret, guess, tries = 0;

    srand(time(NULL));
    secret = rand() % 100 + 1;   /* random number from 1 to 100 */

    printf("I am thinking of a number from 1 to 100.\n");

    do {
        printf("Your guess: ");
        scanf("%d", &guess);
        tries++;

        if (guess < secret)
            printf("Too low!\n");
        else if (guess > secret)
            printf("Too high!\n");
    } while (guess != secret);

    printf("Correct! You got it in %d tries.\n", tries);
    return 0;
}