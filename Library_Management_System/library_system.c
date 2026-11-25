#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define MAX_BOOKS 50
#define MAX_ISSUES 100
#define FINE_PER_DAY 2.0f // $2 fine per overdue day
#define STANDARD_LOAN_DAYS 14

typedef struct {
    int id;
    char title[60];
    char author[50];
    char genre[30];
    int totalCopies;
    int availableCopies;
} Book;

typedef struct {
    int issueId;
    int bookId;
    int studentRoll;
    int issueDay; // Relative calendar day (e.g. Day 1)
    int dueDay;   // e.g. Day 15
    int isReturned;
    float finePaid;
} IssueRecord;

Book books[MAX_BOOKS];
int bookCount = 0;

IssueRecord issueRecords[MAX_ISSUES];
int issueCount = 0;
int nextIssueId = 2001;

void clearBuffer() {
    while (getchar() != '\n');
}

void seedLibraryData() {
    books[0].id = 101;
    strcpy(books[0].title, "The C Programming Language");
    strcpy(books[0].author, "Kernighan & Ritchie");
    strcpy(books[0].genre, "Computer Science");
    books[0].totalCopies = 5;
    books[0].availableCopies = 4;

    books[1].id = 102;
    strcpy(books[1].title, "Data Structures Using C");
    strcpy(books[1].author, "Reema Thareja");
    strcpy(books[1].genre, "Computer Science");
    books[1].totalCopies = 3;
    books[1].availableCopies = 2;

    books[2].id = 103;
    strcpy(books[2].title, "Clean Code");
    strcpy(books[2].author, "Robert C. Martin");
    strcpy(books[2].genre, "Software Eng");
    books[2].totalCopies = 4;
    books[2].availableCopies = 4;

    books[3].id = 104;
    strcpy(books[3].title, "Operating System Concepts");
    strcpy(books[3].author, "Silberschatz");
    strcpy(books[3].genre, "Computer Science");
    books[3].totalCopies = 2;
    books[3].availableCopies = 0; // Out of stock for demo!

    bookCount = 4;

    // Seed 2 active issues
    issueRecords[0].issueId = 2001;
    issueRecords[0].bookId = 101;
    issueRecords[0].studentRoll = 501;
    issueRecords[0].issueDay = 1;
    issueRecords[0].dueDay = 15;
    issueRecords[0].isReturned = 0;
    issueRecords[0].finePaid = 0.0f;

    issueRecords[1].issueId = 2002;
    issueRecords[1].bookId = 102;
    issueRecords[1].studentRoll = 502;
    issueRecords[1].issueDay = 5;
    issueRecords[1].dueDay = 19;
    issueRecords[1].isReturned = 0;
    issueRecords[1].finePaid = 0.0f;

    issueCount = 2;
    nextIssueId = 2003;
}

int findBookIndex(int id) {
    for (int i = 0; i < bookCount; i++) {
        if (books[i].id == id) {
            return i;
        }
    }
    return -1;
}

void displayAllBooks() {
    if (bookCount == 0) {
        printf("\n>> Library Catalog is empty.\n");
        return;
    }

    printf("\n=========================================================================================================\n");
    printf("                                         CAMPUS LIBRARY BOOK CATALOG                                     \n");
    printf("=========================================================================================================\n");
    printf("%-6s | %-28s | %-20s | %-16s | %-5s | %-9s | %-10s\n",
           "ID", "Title", "Author", "Genre", "Total", "Available", "Status");
    printf("---------------------------------------------------------------------------------------------------------\n");

    for (int i = 0; i < bookCount; i++) {
        char status[15];
        if (books[i].availableCopies > 0) {
            strcpy(status, "In Stock");
        } else {
            strcpy(status, "OUT OF STOCK");
        }

        printf("%-6d | %-28s | %-20s | %-16s | %-5d | %-9d | %-10s\n",
               books[i].id,
               books[i].title,
               books[i].author,
               books[i].genre,
               books[i].totalCopies,
               books[i].availableCopies,
               status);
    }
    printf("=========================================================================================================\n");
}

void addBook() {
    if (bookCount >= MAX_BOOKS) {
        printf("\n>> Maximum book storage capacity reached!\n");
        return;
    }

    Book b;
    printf("\n--- REGISTER NEW BOOK ---\n");
    printf("Enter Book ID (e.g. 105): ");
    if (scanf("%d", &b.id) != 1 || b.id <= 0) {
        clearBuffer();
        printf(">> Invalid ID! Must be a positive number.\n");
        return;
    }

    if (findBookIndex(b.id) != -1) {
        printf(">> Error: Book ID %d already exists in catalog!\n", b.id);
        return;
    }

    clearBuffer();
    printf("Enter Book Title: ");
    fgets(b.title, sizeof(b.title), stdin);
    b.title[strcspn(b.title, "\n")] = '\0';

    printf("Enter Author Name: ");
    fgets(b.author, sizeof(b.author), stdin);
    b.author[strcspn(b.author, "\n")] = '\0';

    printf("Enter Genre / Subject: ");
    fgets(b.genre, sizeof(b.genre), stdin);
    b.genre[strcspn(b.genre, "\n")] = '\0';

    printf("Enter Total Copies: ");
    if (scanf("%d", &b.totalCopies) != 1 || b.totalCopies <= 0) {
        clearBuffer();
        printf(">> Invalid quantity! Registration cancelled.\n");
        return;
    }

    b.availableCopies = b.totalCopies;

    books[bookCount] = b;
    bookCount++;

    printf(">> Book '%s' added successfully with %d copies!\n", b.title, b.totalCopies);
}

void searchBook() {
    int id;
    printf("\nEnter Book ID to search: ");
    if (scanf("%d", &id) != 1) {
        clearBuffer();
        printf(">> Invalid ID input!\n");
        return;
    }

    int idx = findBookIndex(id);
    if (idx == -1) {
        printf(">> Book with ID %d not found in library.\n", id);
        return;
    }

    Book b = books[idx];
    printf("\n=========================================\n");
    printf("              BOOK DETAILS               \n");
    printf("=========================================\n");
    printf("  Book ID          : %d\n", b.id);
    printf("  Title            : %s\n", b.title);
    printf("  Author           : %s\n", b.author);
    printf("  Genre            : %s\n", b.genre);
    printf("  Total Copies     : %d\n", b.totalCopies);
    printf("  Available Copies : %d\n", b.availableCopies);
    printf("  Availability     : %s\n", b.availableCopies > 0 ? "IN STOCK" : "CURRENTLY BORROWED");
    printf("=========================================\n");
}

void issueBook() {
    int bookId, studentRoll, issueDay;
    printf("\n--- ISSUE A BOOK TO STUDENT ---\n");
    printf("Enter Book ID to issue: ");
    if (scanf("%d", &bookId) != 1) {
        clearBuffer();
        printf(">> Invalid Book ID!\n");
        return;
    }

    int idx = findBookIndex(bookId);
    if (idx == -1) {
        printf(">> Book with ID %d not found.\n", bookId);
        return;
    }

    if (books[idx].availableCopies <= 0) {
        printf(">> Sorry! All copies of '%s' are currently issued to other students.\n", books[idx].title);
        return;
    }

    printf("Enter Student Roll Number: ");
    if (scanf("%d", &studentRoll) != 1 || studentRoll <= 0) {
        clearBuffer();
        printf(">> Invalid Student Roll Number!\n");
        return;
    }

    printf("Enter Current Calendar Day Number (e.g. 15 for 15th): ");
    if (scanf("%d", &issueDay) != 1 || issueDay <= 0) {
        clearBuffer();
        printf(">> Invalid Day!\n");
        return;
    }

    IssueRecord rec;
    rec.issueId = nextIssueId++;
    rec.bookId = bookId;
    rec.studentRoll = studentRoll;
    rec.issueDay = issueDay;
    rec.dueDay = issueDay + STANDARD_LOAN_DAYS;
    rec.isReturned = 0;
    rec.finePaid = 0.0f;

    issueRecords[issueCount++] = rec;
    books[idx].availableCopies--;

    printf("\n>> SUCCESS: Book '%s' issued to Student Roll No %d!\n", books[idx].title, studentRoll);
    printf(">> Issue Slip ID: #%d | Due on Day: %d (14-day borrowing period)\n", rec.issueId, rec.dueDay);
}

void returnBook() {
    int issueId, returnDay;
    printf("\n--- RETURN BORROWED BOOK ---\n");
    printf("Enter Issue Slip ID (e.g. 2001): ");
    if (scanf("%d", &issueId) != 1) {
        clearBuffer();
        printf(">> Invalid Issue ID!\n");
        return;
    }

    int foundRecordIdx = -1;
    for (int i = 0; i < issueCount; i++) {
        if (issueRecords[i].issueId == issueId) {
            foundRecordIdx = i;
            break;
        }
    }

    if (foundRecordIdx == -1) {
        printf(">> Issue Slip ID #%d not found in records.\n", issueId);
        return;
    }

    if (issueRecords[foundRecordIdx].isReturned) {
        printf(">> This book was ALREADY returned previously!\n");
        return;
    }

    printf("Enter Return Calendar Day Number: ");
    if (scanf("%d", &returnDay) != 1 || returnDay < issueRecords[foundRecordIdx].issueDay) {
        clearBuffer();
        printf(">> Invalid Return Day! Must be on or after issue day.\n");
        return;
    }

    float fine = 0.0f;
    int overdueDays = returnDay - issueRecords[foundRecordIdx].dueDay;
    if (overdueDays > 0) {
        fine = overdueDays * FINE_PER_DAY;
        printf("\n>> NOTICE: Book returned %d days LATE (Due Day was %d)!\n", 
               overdueDays, issueRecords[foundRecordIdx].dueDay);
        printf(">> Overdue Fine Calculated: $%.2f ($%.2f/day)\n", fine, FINE_PER_DAY);
    } else {
        printf("\n>> Book returned on time! No fine applied.\n");
    }

    issueRecords[foundRecordIdx].isReturned = 1;
    issueRecords[foundRecordIdx].finePaid = fine;

    // Increment book stock
    int bookIdx = findBookIndex(issueRecords[foundRecordIdx].bookId);
    if (bookIdx != -1) {
        books[bookIdx].availableCopies++;
    }

    printf(">> Return processed successfully. Available copies of '%s': %d\n", 
           books[bookIdx].title, books[bookIdx].availableCopies);
}

void displayIssuedBooks() {
    if (issueCount == 0) {
        printf("\n>> No active book borrowing records.\n");
        return;
    }

    printf("\n=======================================================================================\n");
    printf("                                 ACTIVE & PAST BOOK LOANS                              \n");
    printf("=======================================================================================\n");
    printf("%-8s | %-7s | %-12s | %-9s | %-7s | %-12s | %-8s\n",
           "Loan ID", "Book ID", "Student Roll", "Issue Day", "Due Day", "Status", "Fine Paid");
    printf("---------------------------------------------------------------------------------------\n");

    for (int i = 0; i < issueCount; i++) {
        printf("#%-7d | %-7d | %-12d | Day %-5d | Day %-3d | %-12s | $%-7.2f\n",
               issueRecords[i].issueId,
               issueRecords[i].bookId,
               issueRecords[i].studentRoll,
               issueRecords[i].issueDay,
               issueRecords[i].dueDay,
               issueRecords[i].isReturned ? "RETURNED" : "ON LOAN",
               issueRecords[i].finePaid);
    }
    printf("=======================================================================================\n");
}

int main() {
    seedLibraryData();

    int choice;
    do {
        printf("\n=========================================\n");
        printf("       CAMPUS LIBRARY MANAGEMENT SYSTEM   \n");
        printf("=========================================\n");
        printf("1. View All Books in Catalog\n");
        printf("2. Add New Book to Catalog\n");
        printf("3. Search Book by ID\n");
        printf("4. Issue Book to Student\n");
        printf("5. Return Book & Settle Fine\n");
        printf("6. View All Book Loans & History\n");
        printf("7. Exit System\n");
        printf("=========================================\n");
        printf("Enter your choice (1-7): ");

        if (scanf("%d", &choice) != 1) {
            clearBuffer();
            printf(">> Invalid input! Enter a number between 1 and 7.\n");
            continue;
        }

        switch (choice) {
            case 1:
                displayAllBooks();
                break;
            case 2:
                addBook();
                break;
            case 3:
                searchBook();
                break;
            case 4:
                issueBook();
                break;
            case 5:
                returnBook();
                break;
            case 6:
                displayIssuedBooks();
                break;
            case 7:
                printf("\nExiting Library System. Happy reading!\n");
                break;
            default:
                printf("\n>> Option out of range! Please choose between 1 and 7.\n");
        }

    } while (choice != 7);

    return 0;
}
