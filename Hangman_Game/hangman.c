#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <time.h>

#define MAX_TRIES 6

// Function to draw the hangman figure based on wrong guesses
void drawHangman(int wrongGuesses) {
    printf("\n");
    switch (wrongGuesses) {
        case 0:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("      |\n");
            printf("      |\n");
            printf("      |\n");
            printf("      |\n");
            printf("=========\n");
            break;
        case 1:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("  O   |\n");
            printf("      |\n");
            printf("      |\n");
            printf("      |\n");
            printf("=========\n");
            break;
        case 2:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("  O   |\n");
            printf("  |   |\n");
            printf("      |\n");
            printf("      |\n");
            printf("=========\n");
            break;
        case 3:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("  O   |\n");
            printf(" /|   |\n");
            printf("      |\n");
            printf("      |\n");
            printf("=========\n");
            break;
        case 4:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("  O   |\n");
            printf(" /|\\  |\n");
            printf("      |\n");
            printf("      |\n");
            printf("=========\n");
            break;
        case 5:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("  O   |\n");
            printf(" /|\\  |\n");
            printf(" /    |\n");
            printf("      |\n");
            printf("=========\n");
            break;
        case 6:
            printf("  +---+\n");
            printf("  |   |\n");
            printf("  O   |\n");
            printf(" /|\\  |\n");
            printf(" / \\  |\n");
            printf("      |\n");
            printf("=========\n");
            break;
    }
    printf("\n");
}

// Function to display the secret word with hidden letters as underscores
void displayWord(char word[], int revealed[]) {
    int length = strlen(word);
    printf("Word: ");
    for (int i = 0; i < length; i++) {
        if (revealed[i] == 1) {
            printf("%c ", word[i]);
        } else {
            printf("_ ");
        }
    }
    printf("\n");
}

// Function to check if all letters have been revealed
int isWordGuessed(int revealed[], int length) {
    for (int i = 0; i < length; i++) {
        if (revealed[i] == 0) {
            return 0; // At least one letter is still hidden
        }
    }
    return 1; // All letters are discovered
}

// Function to check if a letter was already guessed before
int isAlreadyGuessed(char letter, char guessedLetters[], int count) {
    for (int i = 0; i < count; i++) {
        if (guessedLetters[i] == letter) {
            return 1;
        }
    }
    return 0;
}

// Function to play one round of Hangman
void playHangman() {
    // Word list with helpful hints
    char words[][20] = {
        "PROGRAMMING",
        "COMPUTER",
        "DEVELOPER",
        "KEYBOARD",
        "POINTER",
        "VARIABLE",
        "FUNCTION",
        "ALGORITHM"
    };

    char hints[][60] = {
        "Giving instructions to a computer to execute tasks",
        "An electronic device for storing and processing data",
        "A person who creates software applications",
        "An input device containing alphabet and number keys",
        "A special variable that stores a memory address",
        "A named storage location in memory holding a value",
        "A reusable block of code that performs a specific task",
        "A step-by-step procedure for solving a problem"
    };

    int totalWords = sizeof(words) / sizeof(words[0]);

    // Pick a random word from the list
    int randomIndex = rand() % totalWords;
    char *secretWord = words[randomIndex];
    char *hint = hints[randomIndex];
    int wordLength = strlen(secretWord);

    // revealed array: 0 means hidden, 1 means revealed
    int revealed[30] = {0};

    // Array to store guessed letters
    char guessedLetters[30];
    int guessCount = 0;

    int wrongGuesses = 0;

    printf("\n=========================================\n");
    printf("           WELCOME TO HANGMAN            \n");
    printf("=========================================\n");
    printf("Hint: %s\n", hint);

    // Main game loop for this round
    while (wrongGuesses < MAX_TRIES && !isWordGuessed(revealed, wordLength)) {
        drawHangman(wrongGuesses);
        displayWord(secretWord, revealed);

        // Show already guessed letters
        printf("Guessed letters: ");
        if (guessCount == 0) {
            printf("None");
        } else {
            for (int i = 0; i < guessCount; i++) {
                printf("%c ", guessedLetters[i]);
            }
        }
        printf("\n");

        printf("Tries left: %d\n", MAX_TRIES - wrongGuesses);

        // Get user input
        char guess;
        printf("Enter a letter: ");
        scanf(" %c", &guess);

        // Convert lowercase to uppercase for uniformity
        guess = toupper(guess);

        // Validate if input is a valid alphabet
        if (!isalpha(guess)) {
            printf("\n>> Invalid input! Please enter an alphabet letter (A-Z).\n");
            continue;
        }

        // Check if letter was already guessed
        if (isAlreadyGuessed(guess, guessedLetters, guessCount)) {
            printf("\n>> You already tried '%c'. Pick another letter!\n", guess);
            continue;
        }

        // Add to guessed list
        guessedLetters[guessCount] = guess;
        guessCount++;

        // Check if guess is inside secret word
        int found = 0;
        for (int i = 0; i < wordLength; i++) {
            if (secretWord[i] == guess) {
                revealed[i] = 1;
                found = 1;
            }
        }

        if (found) {
            printf("\n>> Good job! '%c' is in the word!\n", guess);
        } else {
            printf("\n>> Oops! '%c' is not in the word.\n", guess);
            wrongGuesses++;
        }
    }

    // Round outcome
    drawHangman(wrongGuesses);
    if (isWordGuessed(revealed, wordLength)) {
        printf("=========================================\n");
        printf("  VICTORY! You saved the hangman!\n");
        printf("  The word was: %s\n", secretWord);
        printf("=========================================\n");
    } else {
        printf("=========================================\n");
        printf("  GAME OVER! You ran out of tries.\n");
        printf("  The secret word was: %s\n", secretWord);
        printf("=========================================\n");
    }
}

int main() {
    // Seed random number generator using current system time
    srand(time(NULL));

    char choice;
    do {
        playHangman();
        printf("\nWould you like to play again? (y/n): ");
        scanf(" %c", &choice);
    } while (choice == 'y' || choice == 'Y');

    printf("\nThank you for playing Hangman! Goodbye!\n");
    return 0;
}
