import java.util.ArrayList;
import java.util.Scanner;

/**
 * =========================================================================
 * STUDENT ACADEMIC GRADE & GPA CALCULATOR IN JAVA
 * Developed by: Burhan Ali (https://github.com/Burhanali2211)
 * Object-Oriented Grade Analysis Engine
 * =========================================================================
 */
class Student {
    private int rollNumber;
    private String name;
    private double[] marks;
    private double totalMarks;
    private double percentage;
    private String letterGrade;
    private double gpa;
    private boolean isPassed;

    public Student(int rollNumber, String name, double[] marks) {
        this.rollNumber = rollNumber;
        this.name = name;
        this.marks = marks;
        calculatePerformance();
    }

    private void calculatePerformance() {
        this.totalMarks = 0;
        this.isPassed = true;

        for (double m : marks) {
            this.totalMarks += m;
            if (m < 40.0) { // Passing criteria: at least 40 in every subject
                this.isPassed = false;
            }
        }

        this.percentage = this.totalMarks / marks.length;

        if (this.percentage >= 90.0) {
            this.letterGrade = "A+";
            this.gpa = 4.0;
        } else if (this.percentage >= 80.0) {
            this.letterGrade = "A";
            this.gpa = 3.7;
        } else if (this.percentage >= 70.0) {
            this.letterGrade = "B";
            this.gpa = 3.0;
        } else if (this.percentage >= 60.0) {
            this.letterGrade = "C";
            this.gpa = 2.0;
        } else if (this.percentage >= 50.0) {
            this.letterGrade = "D";
            this.gpa = 1.0;
        } else {
            this.letterGrade = "F";
            this.gpa = 0.0;
            this.isPassed = false;
        }
    }

    public int getRollNumber() { return rollNumber; }
    public String getName() { return name; }
    public double getTotalMarks() { return totalMarks; }
    public double getPercentage() { return percentage; }
    public String getLetterGrade() { return letterGrade; }
    public double getGpa() { return gpa; }
    public boolean isPassed() { return isPassed; }
}

public class GradeCalculator {
    private static Scanner scanner = new Scanner(System.in);
    private static ArrayList<Student> studentList = new ArrayList<>();

    public static void seedDemoData() {
        studentList.add(new Student(101, "Aamir Khan", new double[]{88.0, 92.0, 85.0}));
        studentList.add(new Student(102, "Fatima Zehra", new double[]{76.0, 82.0, 79.0}));
        studentList.add(new Student(103, "Bilal Ahmad", new double[]{35.0, 65.0, 70.0})); // Failed one subject!
    }

    public static void displayAllStudents() {
        if (studentList.isEmpty()) {
            System.out.println(">> No student records found.");
            return;
        }

        System.out.println("\n=======================================================================================");
        System.out.println("                              COLLEGE GRADE REPORT CARD                                ");
        System.out.println("=======================================================================================");
        System.out.printf("%-8s | %-18s | %-8s | %-12s | %-6s | %-6s | %-8s\n",
                "Roll No", "Student Name", "Total", "Percentage", "Grade", "GPA", "Status");
        System.out.println("---------------------------------------------------------------------------------------");

        for (Student s : studentList) {
            System.out.printf("%-8d | %-18s | %-8.1f | %-11.2f%% | %-6s | %-6.1f | %-8s\n",
                    s.getRollNumber(),
                    s.getName(),
                    s.getTotalMarks(),
                    s.getPercentage(),
                    s.getLetterGrade(),
                    s.getGpa(),
                    s.isPassed() ? "PASSED" : "FAILED");
        }
        System.out.println("=======================================================================================");
    }

    public static void addNewStudent() {
        System.out.println("\n--- ADD NEW STUDENT ---");
        System.out.print("Enter Roll Number: ");
        if (!scanner.hasNextInt()) {
            scanner.next();
            System.out.println(">> Invalid roll number!");
            return;
        }
        int roll = scanner.nextInt();
        scanner.nextLine(); // Clear newline

        System.out.print("Enter Student Name: ");
        String name = scanner.nextLine().trim();

        System.out.print("Enter Number of Subjects: ");
        int numSubjects = scanner.nextInt();
        if (numSubjects <= 0 || numSubjects > 10) {
            System.out.println(">> Invalid number of subjects (1-10 allowed)!");
            return;
        }

        double[] marks = new double[numSubjects];
        for (int i = 0; i < numSubjects; i++) {
            System.out.print("Enter marks for Subject " + (i + 1) + " (0 - 100): ");
            marks[i] = scanner.nextDouble();
            if (marks[i] < 0 || marks[i] > 100) {
                System.out.println(">> Invalid marks! Defaulting to 0.");
                marks[i] = 0;
            }
        }

        Student s = new Student(roll, name, marks);
        studentList.add(s);
        System.out.println(">> Student '" + name + "' added successfully with Grade: " + s.getLetterGrade());
    }

    public static void main(String[] args) {
        seedDemoData();

        int choice = 0;
        do {
            System.out.println("\n=======================================================");
            System.out.println("         STUDENT GRADE & GPA CALCULATOR (JAVA)         ");
            System.out.println("                 Developed by Burhan Ali               ");
            System.out.println("=======================================================");
            System.out.println("1. View All Student Grade Sheets");
            System.out.println("2. Add New Student Record");
            System.out.println("3. Exit");
            System.out.println("=======================================================");
            System.out.print("Enter choice (1-3): ");

            if (!scanner.hasNextInt()) {
                scanner.next();
                continue;
            }
            choice = scanner.nextInt();

            switch (choice) {
                case 1:
                    displayAllStudents();
                    break;
                case 2:
                    addNewStudent();
                    break;
                case 3:
                    System.out.println("Exiting Grade Calculator. All the best!");
                    break;
                default:
                    System.out.println("Invalid choice!");
            }
        } while (choice != 3);
    }
}
