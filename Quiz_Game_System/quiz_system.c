#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define TOTAL_QUESTIONS 8
#define MAX_LEADERBOARD 10

typedef struct {
    int id;
    char question[150];
    char options[4][60];
    char correctOption; // 'A', 'B', 'C', or 'D'
    char explanation[120];
} Question;

typedef struct {
    char playerName[40];
    int score;
    int correct;
    int wrong;
    float accuracy;
} ScoreRecord;

Question questionBank[TOTAL_QUESTIONS];
ScoreRecord leaderboard[MAX_LEADERBOARD];
int leaderboardCount = 0;

void clearBuffer() {
    while (getchar() != '\n');
}

void seedQuestionBank() {
    questionBank[0].id = 1;
    strcpy(questionBank[0].question, "Which format specifier is used to print an integer in C?");
    strcpy(questionBank[0].options[0], "A. %f");
    strcpy(questionBank[0].options[1], "B. %d");
    strcpy(questionBank[0].options[2], "C. %c");
    strcpy(questionBank[0].options[3], "D. %s");
    questionBank[0].correctOption = 'B';
    strcpy(questionBank[0].explanation, "%d or %i is used for signed decimal integers in printf/scanf.");

    questionBank[1].id = 2;
    strcpy(questionBank[1].question, "What is the size of an 'int' data type on standard 32-bit/64-bit systems?");
    strcpy(questionBank[1].options[0], "A. 1 Byte");
    strcpy(questionBank[1].options[1], "B. 2 Bytes");
    strcpy(questionBank[1].options[2], "C. 4 Bytes");
    strcpy(questionBank[1].options[3], "D. 8 Bytes");
    questionBank[1].correctOption = 'C';
    strcpy(questionBank[1].explanation, "In modern C on 32-bit and 64-bit platforms, standard int is 4 bytes (32 bits).");

    questionBank[2].id = 3;
    strcpy(questionBank[2].question, "Which loop guarantees execution of its body AT LEAST once?");
    strcpy(questionBank[2].options[0], "A. for loop");
    strcpy(questionBank[2].options[1], "B. while loop");
    strcpy(questionBank[2].options[2], "C. do-while loop");
    strcpy(questionBank[2].options[3], "D. nested loop");
    questionBank[2].correctOption = 'C';
    strcpy(questionBank[2].explanation, "A do-while loop evaluates its condition after executing the loop body once.");

    questionBank[3].id = 4;
    strcpy(questionBank[3].question, "What does the '&' operator represent when used before a variable in scanf?");
    strcpy(questionBank[3].options[0], "A. Bitwise AND");
    strcpy(questionBank[3].options[1], "B. Address-of operator");
    strcpy(questionBank[3].options[2], "C. Value-at-address");
    strcpy(questionBank[3].options[3], "D. Reference counter");
    questionBank[3].correctOption = 'B';
    strcpy(questionBank[3].explanation, "& returns the memory address where the variable is located.");

    questionBank[4].id = 5;
    strcpy(questionBank[4].question, "Which character terminates a C string in memory?");
    strcpy(questionBank[4].options[0], "A. \\n");
    strcpy(questionBank[4].options[1], "B. \\t");
    strcpy(questionBank[4].options[2], "C. \\0 (Null character)");
    strcpy(questionBank[4].options[3], "D. EOF");
    questionBank[4].correctOption = 'C';
    strcpy(questionBank[4].explanation, "C strings are null-terminated character arrays ending with '\\0'.");

    questionBank[5].id = 6;
    strcpy(questionBank[5].question, "Which function dynamically allocates uninitialized memory on the heap in C?");
    strcpy(questionBank[5].options[0], "A. malloc()");
    strcpy(questionBank[5].options[1], "B. calloc()");
    strcpy(questionBank[5].options[2], "C. free()");
    strcpy(questionBank[5].options[3], "D. realloc()");
    questionBank[5].correctOption = 'A';
    strcpy(questionBank[5].explanation, "malloc() allocates raw uninitialized memory; calloc() zeroes it out.");

    questionBank[6].id = 7;
    strcpy(questionBank[6].question, "What is the return value of main() if a program terminates successfully?");
    strcpy(questionBank[6].options[0], "A. -1");
    strcpy(questionBank[6].options[1], "B. 0");
    strcpy(questionBank[6].options[2], "C. 1");
    strcpy(questionBank[6].options[3], "D. NULL");
    questionBank[6].correctOption = 'B';
    strcpy(questionBank[6].explanation, "Returning 0 from main signals standard successful execution to the operating system.");

    questionBank[7].id = 8;
    strcpy(questionBank[7].question, "Which keyword stops execution inside a switch case statement?");
    strcpy(questionBank[7].options[0], "A. stop");
    strcpy(questionBank[7].options[1], "B. exit");
    strcpy(questionBank[7].options[2], "C. break");
    strcpy(questionBank[7].options[3], "D. return");
    questionBank[7].correctOption = 'C';
    strcpy(questionBank[7].explanation, "The break keyword terminates the switch block and prevents fall-through.");
}

void seedLeaderboard() {
    strcpy(leaderboard[0].playerName, "Sarah Conner");
    leaderboard[0].score = 28;
    leaderboard[0].correct = 7;
    leaderboard[0].wrong = 1;
    leaderboard[0].accuracy = 87.5f;

    strcpy(leaderboard[1].playerName, "Alex Murphy");
    leaderboard[1].score = 20;
    leaderboard[1].correct = 6;
    leaderboard[1].wrong = 2;
    leaderboard[1].accuracy = 75.0f;

    leaderboardCount = 2;
}

void playQuiz() {
    char name[40];
    printf("\n--- START NEW QUIZ ROUND ---\n");
    clearBuffer();
    printf("Enter Player Name: ");
    fgets(name, sizeof(name), stdin);
    name[strcspn(name, "\n")] = '\0';

    int score = 0;
    int correct = 0;
    int wrong = 0;
    int lifelineAvailable = 1; // 50-50 Lifeline

    printf("\n=======================================================\n");
    printf("  RULES & SCORING:\n");
    printf("  - Correct Answer : +4 Points\n");
    printf("  - Wrong Answer   : -1 Point (Negative Marking)\n");
    printf("  - Skip Question  : 0 Points (Enter 'S')\n");
    printf("  - 50:50 Lifeline : Enter 'L' (Available ONCE per game)\n");
    printf("=======================================================\n");

    for (int i = 0; i < TOTAL_QUESTIONS; i++) {
        printf("\n-------------------------------------------------------\n");
        printf("Question %d of %d:\n", i + 1, TOTAL_QUESTIONS);
        printf("%s\n", questionBank[i].question);
        printf("-------------------------------------------------------\n");
        for (int opt = 0; opt < 4; opt++) {
            printf("%s\n", questionBank[i].options[opt]);
        }
        if (lifelineAvailable) {
            printf("[L] Use 50:50 Lifeline (Removes 2 incorrect options)\n");
        }
        printf("[S] Skip this question (0 penalty)\n");
        printf("-------------------------------------------------------\n");

        char choice;
        while (1) {
            printf("Your Answer (A/B/C/D%s/S): ", lifelineAvailable ? "/L" : "");
            if (scanf(" %c", &choice) != 1) {
                clearBuffer();
                continue;
            }
            choice = toupper(choice);

            if (choice == 'L') {
                if (!lifelineAvailable) {
                    printf(">> 50:50 Lifeline already used in this round!\n");
                    continue;
                }
                lifelineAvailable = 0;
                printf("\n>>> 50:50 LIFELINE ACTIVATED! Remaining Options:\n");
                // Show correct option and one wrong option
                char correct = questionBank[i].correctOption;
                char decoy = (correct == 'A') ? 'B' : 'A';
                for (int opt = 0; opt < 4; opt++) {
                    if (questionBank[i].options[opt][0] == correct || questionBank[i].options[opt][0] == decoy) {
                        printf("%s\n", questionBank[i].options[opt]);
                    }
                }
                continue;
            }

            if (choice == 'S') {
                printf(">> Question Skipped. Score unaffected.\n");
                break;
            }

            if (choice >= 'A' && choice <= 'D') {
                if (choice == questionBank[i].correctOption) {
                    printf(">> CORRECT! (+4 Points)\n");
                    score += 4;
                    correct++;
                } else {
                    printf(">> WRONG! Correct answer was: %c (-1 Point)\n", questionBank[i].correctOption);
                    score -= 1;
                    wrong++;
                }
                printf("   Explanation: %s\n", questionBank[i].explanation);
                break;
            }

            printf(">> Invalid input! Please enter A, B, C, D%s or S.\n", lifelineAvailable ? ", L" : "");
        }
    }

    float accuracy = (TOTAL_QUESTIONS > 0) ? ((float)correct / TOTAL_QUESTIONS) * 100.0f : 0.0f;

    printf("\n=======================================================\n");
    printf("                    QUIZ COMPLETED!                    \n");
    printf("=======================================================\n");
    printf("  Player Name      : %s\n", name);
    printf("  Final Score      : %d / %d\n", score, TOTAL_QUESTIONS * 4);
    printf("  Correct Answers  : %d\n", correct);
    printf("  Wrong Answers    : %d\n", wrong);
    printf("  Accuracy Rate    : %.1f%%\n", accuracy);

    // Performance ranking
    if (score >= 24) {
        printf("  Title Conferred  : [Grandmaster C Programmer]\n");
    } else if (score >= 16) {
        printf("  Title Conferred  : [Proficient C Developer]\n");
    } else if (score >= 8) {
        printf("  Title Conferred  : [Junior Apprentice]\n");
    } else {
        printf("  Title Conferred  : [Need Revision - Keep Practicing!]\n");
    }
    printf("=======================================================\n");

    // Record on leaderboard
    if (leaderboardCount < MAX_LEADERBOARD) {
        strcpy(leaderboard[leaderboardCount].playerName, name);
        leaderboard[leaderboardCount].score = score;
        leaderboard[leaderboardCount].correct = correct;
        leaderboard[leaderboardCount].wrong = wrong;
        leaderboard[leaderboardCount].accuracy = accuracy;
        leaderboardCount++;
    }
}

void viewLeaderboard() {
    if (leaderboardCount == 0) {
        printf("\n>> Leaderboard is currently empty.\n");
        return;
    }

    printf("\n=======================================================================\n");
    printf("                       HALL OF FAME - LEADERBOARD                      \n");
    printf("=======================================================================\n");
    printf("%-5s | %-20s | %-8s | %-8s | %-6s | %-10s\n",
           "Rank", "Player Name", "Score", "Correct", "Wrong", "Accuracy");
    printf("-----------------------------------------------------------------------\n");

    for (int i = 0; i < leaderboardCount; i++) {
        printf("#%-4d | %-20s | %-8d | %-8d | %-6d | %-9.1f%%\n",
               i + 1,
               leaderboard[i].playerName,
               leaderboard[i].score,
               leaderboard[i].correct,
               leaderboard[i].wrong,
               leaderboard[i].accuracy);
    }
    printf("=======================================================================\n");
}

void studyQuestions() {
    printf("\n=======================================================================\n");
    printf("                      STUDY GUIDE & QUESTION REPOSITORY                \n");
    printf("=======================================================================\n");
    for (int i = 0; i < TOTAL_QUESTIONS; i++) {
        printf("Q%d: %s\n", i + 1, questionBank[i].question);
        printf("    Correct Answer: %c\n", questionBank[i].correctOption);
        printf("    Key Concept   : %s\n\n", questionBank[i].explanation);
    }
    printf("=======================================================================\n");
}

int main() {
    seedQuestionBank();
    seedLeaderboard();

    int choice;
    do {
        printf("\n=========================================\n");
        printf("         C PROGRAMMING QUIZ SYSTEM       \n");
        printf("=========================================\n");
        printf("1. Play Quiz Challenge\n");
        printf("2. View High Score Leaderboard\n");
        printf("3. Study Guide & Questions Repository\n");
        printf("4. Exit System\n");
        printf("=========================================\n");
        printf("Enter your choice (1-4): ");

        if (scanf("%d", &choice) != 1) {
            clearBuffer();
            printf(">> Invalid choice! Please enter a number 1-4.\n");
            continue;
        }

        switch (choice) {
            case 1:
                playQuiz();
                break;
            case 2:
                viewLeaderboard();
                break;
            case 3:
                studyQuestions();
                break;
            case 4:
                printf("\nExiting Quiz Arena. Keep coding and learning!\n");
                break;
            default:
                printf("\n>> Option out of range! Choose 1 to 4.\n");
        }

    } while (choice != 4);

    return 0;
}
