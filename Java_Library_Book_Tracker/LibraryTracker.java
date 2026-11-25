import java.util.ArrayList;
import java.util.Scanner;

/**
 * =========================================================================
 * CAMPUS LIBRARY BOOK TRACKING & CIRCULATION SYSTEM (JAVA)
 * Developed by: Burhan Ali (https://github.com/Burhanali2211)
 * OOP Collection & Entity Relationship Demonstration
 * =========================================================================
 */
class Book {
    private int bookId;
    private String title;
    private String author;
    private boolean isIssued;
    private String issuedTo;
    private int issueDay;

    public Book(int bookId, String title, String author) {
        this.bookId = bookId;
        this.title = title;
        this.author = author;
        this.isIssued = false;
        this.issuedTo = "None";
        this.issueDay = 0;
    }

    public int getBookId() { return bookId; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public boolean isIssued() { return isIssued; }
    public String getIssuedTo() { return issuedTo; }

    public boolean issue(String studentName, int day) {
        if (isIssued) {
            System.out.println(">> Error: Book '" + title + "' is already issued to " + issuedTo + "!");
            return false;
        }
        this.isIssued = true;
        this.issuedTo = studentName;
        this.issueDay = day;
        System.out.println(">> Success! Book '" + title + "' issued to " + studentName + " on Day " + day + ".");
        return true;
    }

    public double returnBook(int returnDay) {
        if (!isIssued) {
            System.out.println(">> Error: This book is not currently issued!");
            return 0.0;
        }

        int loanDuration = returnDay - this.issueDay;
        double fine = 0.0;
        if (loanDuration > 14) {
            int overdueDays = loanDuration - 14;
            fine = overdueDays * 1.50; // $1.50 per day
            System.out.println(">> NOTICE: Returned " + overdueDays + " days late! Overdue Fine: $" + String.format("%.2f", fine));
        } else {
            System.out.println(">> Returned on time. No overdue fine applied.");
        }

        this.isIssued = false;
        this.issuedTo = "None";
        this.issueDay = 0;
        return fine;
    }
}

public class LibraryTracker {
    private static Scanner scanner = new Scanner(System.in);
    private static ArrayList<Book> catalog = new ArrayList<>();

    public static void seedCatalog() {
        catalog.add(new Book(101, "Introduction to Java", "Herbert Schildt"));
        catalog.add(new Book(102, "Data Structures in Java", "Robert Lafore"));
        catalog.add(new Book(103, "Effective Java", "Joshua Bloch"));
        catalog.add(new Book(104, "Design Patterns", "Erich Gamma"));
    }

    public static Book findBook(int id) {
        for (Book b : catalog) {
            if (b.getBookId() == id) {
                return b;
            }
        }
        return null;
    }

    public static void displayCatalog() {
        System.out.println("\n=======================================================================================");
        System.out.println("                              CAMPUS LIBRARY CATALOG                                   ");
        System.out.println("=======================================================================================");
        System.out.printf("%-6s | %-28s | %-20s | %-12s | %-12s\n",
                "ID", "Title", "Author", "Status", "Holder");
        System.out.println("---------------------------------------------------------------------------------------");

        for (Book b : catalog) {
            System.out.printf("%-6d | %-28s | %-20s | %-12s | %-12s\n",
                    b.getBookId(),
                    b.getTitle(),
                    b.getAuthor(),
                    b.isIssued() ? "ISSUED" : "AVAILABLE",
                    b.getIssuedTo());
        }
        System.out.println("=======================================================================================");
    }

    public static void main(String[] args) {
        seedCatalog();

        int choice = 0;
        do {
            System.out.println("\n=======================================================");
            System.out.println("           CAMPUS LIBRARY BOOK TRACKER (JAVA)          ");
            System.out.println("                 Developed by Burhan Ali               ");
            System.out.println("=======================================================");
            System.out.println("1. View All Books in Catalog");
            System.out.println("2. Issue a Book");
            System.out.println("3. Return a Book & Settle Fine");
            System.out.println("4. Exit");
            System.out.println("=======================================================");
            System.out.print("Enter choice (1-4): ");

            if (!scanner.hasNextInt()) {
                scanner.next();
                continue;
            }
            choice = scanner.nextInt();

            switch (choice) {
                case 1:
                    displayCatalog();
                    break;

                case 2:
                    System.out.print("Enter Book ID to issue: ");
                    int issueId = scanner.nextInt();
                    Book bIssue = findBook(issueId);
                    if (bIssue == null) {
                        System.out.println(">> Book ID not found!");
                        break;
                    }
                    scanner.nextLine();
                    System.out.print("Enter Student Name: ");
                    String sName = scanner.nextLine().trim();
                    System.out.print("Enter Current Day (1-30): ");
                    int issueDay = scanner.nextInt();
                    bIssue.issue(sName, issueDay);
                    break;

                case 3:
                    System.out.print("Enter Book ID to return: ");
                    int returnId = scanner.nextInt();
                    Book bReturn = findBook(returnId);
                    if (bReturn == null) {
                        System.out.println(">> Book ID not found!");
                        break;
                    }
                    System.out.print("Enter Return Day (1-30): ");
                    int retDay = scanner.nextInt();
                    bReturn.returnBook(retDay);
                    break;

                case 4:
                    System.out.println("Exiting Library Tracker. Happy reading!");
                    break;

                default:
                    System.out.println("Invalid option!");
            }
        } while (choice != 4);
    }
}
