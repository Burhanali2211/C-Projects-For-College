#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_STUDENTS 50
#define NUM_SUBJECTS 3

// Structure defining a Student
typedef struct {
    int rollNo;
    char name[50];
    char course[30];
    float marks[NUM_SUBJECTS];
    float total;
    float percentage;
    char grade;
} Student;

// Global array of students and current count
Student students[MAX_STUDENTS];
int studentCount = 0;

// Helper function to flush leftover characters from stdin
void clearBuffer() {
    while (getchar() != '\n');
}

// Helper function to calculate grade based on percentage
char calculateGrade(float percentage) {
    if (percentage >= 90.0) return 'A';
    if (percentage >= 75.0) return 'B';
    if (percentage >= 60.0) return 'C';
    if (percentage >= 50.0) return 'D';
    return 'F';
}

// Function to seed initial demo data
void seedInitialData() {
    students[0].rollNo = 101;
    strcpy(students[0].name, "Alice Johnson");
    strcpy(students[0].course, "Computer Science");
    students[0].marks[0] = 88.0;
    students[0].marks[1] = 92.5;
    students[0].marks[2] = 85.0;
    students[0].total = 265.5;
    students[0].percentage = 88.5;
    students[0].grade = calculateGrade(students[0].percentage);

    students[1].rollNo = 102;
    strcpy(students[1].name, "Bob Smith");
    strcpy(students[1].course, "Information Tech");
    students[1].marks[0] = 72.0;
    students[1].marks[1] = 68.0;
    students[1].marks[2] = 74.0;
    students[1].total = 214.0;
    students[1].percentage = 71.33;
    students[1].grade = calculateGrade(students[1].percentage);

    students[2].rollNo = 103;
    strcpy(students[2].name, "Charlie Davis");
    strcpy(students[2].course, "Software Eng");
    students[2].marks[0] = 95.0;
    students[2].marks[1] = 98.0;
    students[2].marks[2] = 94.0;
    students[2].total = 287.0;
    students[2].percentage = 95.67;
    students[2].grade = calculateGrade(students[2].percentage);

    studentCount = 3;
}

// Check if a roll number already exists
int findIndexByRoll(int rollNo) {
    for (int i = 0; i < studentCount; i++) {
        if (students[i].rollNo == rollNo) {
            return i; // Found at index i
        }
    }
    return -1; // Not found
}

// Function to add a new student
void addStudent() {
    if (studentCount >= MAX_STUDENTS) {
        printf("\n>> System Capacity Full! Cannot add more students.\n");
        return;
    }

    Student newStudent;
    printf("\n--- ADD NEW STUDENT ---\n");

    printf("Enter Roll Number: ");
    if (scanf("%d", &newStudent.rollNo) != 1 || newStudent.rollNo <= 0) {
        clearBuffer();
        printf(">> Invalid Roll Number! Must be a positive integer.\n");
        return;
    }

    if (findIndexByRoll(newStudent.rollNo) != -1) {
        printf(">> Error: Student with Roll Number %d already exists!\n", newStudent.rollNo);
        return;
    }

    clearBuffer();
    printf("Enter Full Name: ");
    fgets(newStudent.name, sizeof(newStudent.name), stdin);
    newStudent.name[strcspn(newStudent.name, "\n")] = '\0'; // Remove newline

    printf("Enter Course / Department: ");
    fgets(newStudent.course, sizeof(newStudent.course), stdin);
    newStudent.course[strcspn(newStudent.course, "\n")] = '\0';

    newStudent.total = 0;
    for (int i = 0; i < NUM_SUBJECTS; i++) {
        printf("Enter Marks for Subject %d (0 - 100): ", i + 1);
        if (scanf("%f", &newStudent.marks[i]) != 1 || newStudent.marks[i] < 0 || newStudent.marks[i] > 100) {
            clearBuffer();
            printf(">> Invalid Marks entered! Must be between 0 and 100. Registration cancelled.\n");
            return;
        }
        newStudent.total += newStudent.marks[i];
    }

    newStudent.percentage = newStudent.total / NUM_SUBJECTS;
    newStudent.grade = calculateGrade(newStudent.percentage);

    students[studentCount] = newStudent;
    studentCount++;

    printf(">> Student '%s' added successfully with Grade '%c'!\n", newStudent.name, newStudent.grade);
}

// Function to display all students in tabular format
void displayAllStudents() {
    if (studentCount == 0) {
        printf("\n>> No student records available in the system.\n");
        return;
    }

    printf("\n========================================================================================\n");
    printf("                                STUDENT DATABASE RECORDS                                \n");
    printf("========================================================================================\n");
    printf("%-8s | %-20s | %-16s | %-7s | %-10s | %-5s\n", 
           "Roll No", "Student Name", "Course", "Total", "Percentage", "Grade");
    printf("----------------------------------------------------------------------------------------\n");

    for (int i = 0; i < studentCount; i++) {
        printf("%-8d | %-20s | %-16s | %-7.1f | %-9.2f%% |   %-3c\n",
               students[i].rollNo,
               students[i].name,
               students[i].course,
               students[i].total,
               students[i].percentage,
               students[i].grade);
    }
    printf("========================================================================================\n");
    printf("Total Enrolled Students: %d\n", studentCount);
}

// Function to search student by roll number
void searchStudent() {
    int rollNo;
    printf("\nEnter Roll Number to search: ");
    if (scanf("%d", &rollNo) != 1) {
        clearBuffer();
        printf(">> Invalid input! Please enter a valid number.\n");
        return;
    }

    int idx = findIndexByRoll(rollNo);
    if (idx == -1) {
        printf(">> Student with Roll Number %d not found.\n", rollNo);
        return;
    }

    printf("\n--- STUDENT RECORD FOUND ---\n");
    printf("Roll Number : %d\n", students[idx].rollNo);
    printf("Full Name   : %s\n", students[idx].name);
    printf("Course      : %s\n", students[idx].course);
    for (int i = 0; i < NUM_SUBJECTS; i++) {
        printf("Subject %d   : %.2f / 100\n", i + 1, students[idx].marks[i]);
    }
    printf("Total Marks : %.2f / %d\n", students[idx].total, NUM_SUBJECTS * 100);
    printf("Percentage  : %.2f%%\n", students[idx].percentage);
    printf("Final Grade : %c\n", students[idx].grade);
    printf("----------------------------\n");
}

// Function to update student marks
void updateStudentMarks() {
    int rollNo;
    printf("\nEnter Roll Number to update marks: ");
    if (scanf("%d", &rollNo) != 1) {
        clearBuffer();
        printf(">> Invalid input!\n");
        return;
    }

    int idx = findIndexByRoll(rollNo);
    if (idx == -1) {
        printf(">> Student with Roll Number %d not found.\n", rollNo);
        return;
    }

    printf("Updating marks for student: %s (Roll No: %d)\n", students[idx].name, students[idx].rollNo);
    students[idx].total = 0;
    for (int i = 0; i < NUM_SUBJECTS; i++) {
        printf("Enter new Marks for Subject %d (0 - 100): ", i + 1);
        if (scanf("%f", &students[idx].marks[i]) != 1 || students[idx].marks[i] < 0 || students[idx].marks[i] > 100) {
            clearBuffer();
            printf(">> Invalid Marks entered! Update aborted.\n");
            return;
        }
        students[idx].total += students[idx].marks[i];
    }

    students[idx].percentage = students[idx].total / NUM_SUBJECTS;
    students[idx].grade = calculateGrade(students[idx].percentage);

    printf(">> Marks updated successfully! New Percentage: %.2f%%, Grade: %c\n", 
           students[idx].percentage, students[idx].grade);
}

// Function to delete a student record
void deleteStudent() {
    int rollNo;
    printf("\nEnter Roll Number to delete: ");
    if (scanf("%d", &rollNo) != 1) {
        clearBuffer();
        printf(">> Invalid input!\n");
        return;
    }

    int idx = findIndexByRoll(rollNo);
    if (idx == -1) {
        printf(">> Student with Roll Number %d not found.\n", rollNo);
        return;
    }

    char deletedName[50];
    strcpy(deletedName, students[idx].name);

    // Shift left
    for (int i = idx; i < studentCount - 1; i++) {
        students[i] = students[i + 1];
    }
    studentCount--;

    printf(">> Record for student '%s' (Roll No: %d) permanently deleted.\n", deletedName, rollNo);
}

// Function to display statistical analytics
void displayStatistics() {
    if (studentCount == 0) {
        printf("\n>> No data available for statistics.\n");
        return;
    }

    float classTotalPercentage = 0;
    int topperIdx = 0;
    int passCount = 0;

    for (int i = 0; i < studentCount; i++) {
        classTotalPercentage += students[i].percentage;
        if (students[i].percentage > students[topperIdx].percentage) {
            topperIdx = i;
        }
        if (students[i].grade != 'F') {
            passCount++;
        }
    }

    printf("\n=========================================\n");
    printf("         CLASS ANALYTICS & STATS         \n");
    printf("=========================================\n");
    printf("Total Enrolled Students : %d\n", studentCount);
    printf("Class Average Score     : %.2f%%\n", classTotalPercentage / studentCount);
    printf("Class Topper            : %s (%.2f%%, Grade %c)\n", 
           students[topperIdx].name, students[topperIdx].percentage, students[topperIdx].grade);
    printf("Passing Students        : %d\n", passCount);
    printf("Failing Students        : %d\n", studentCount - passCount);
    printf("=========================================\n");
}

int main() {
    seedInitialData();

    int choice;
    do {
        printf("\n=========================================\n");
        printf("      STUDENT RECORD MANAGEMENT SYSTEM   \n");
        printf("=========================================\n");
        printf("1. Display All Student Records\n");
        printf("2. Add New Student Record\n");
        printf("3. Search Student by Roll Number\n");
        printf("4. Update Student Marks\n");
        printf("5. Delete Student Record\n");
        printf("6. View Class Statistics & Topper\n");
        printf("7. Exit System\n");
        printf("=========================================\n");
        printf("Enter your choice (1-7): ");

        if (scanf("%d", &choice) != 1) {
            clearBuffer();
            printf(">> Invalid input! Please enter a number between 1 and 7.\n");
            continue;
        }

        switch (choice) {
            case 1:
                displayAllStudents();
                break;
            case 2:
                addStudent();
                break;
            case 3:
                searchStudent();
                break;
            case 4:
                updateStudentMarks();
                break;
            case 5:
                deleteStudent();
                break;
            case 6:
                displayStatistics();
                break;
            case 7:
                printf("\nExiting Student Management System. Have a great day!\n");
                break;
            default:
                printf("\n>> Option out of range! Please choose between 1 and 7.\n");
        }

    } while (choice != 7);

    return 0;
}
