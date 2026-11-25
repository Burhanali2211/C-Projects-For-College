#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_PATIENTS 50

typedef struct {
    int id;
    char name[50];
    int age;
    char gender[10];
    char disease[40];
    char department[30];
    char doctor[40];
    int roomType; // 1: General Ward ($50/day), 2: Semi-Private ($120/day), 3: ICU ($300/day)
    int daysAdmitted;
    float medicineCharges;
    float totalBill;
    int isDischarged; // 0: Admitted, 1: Discharged
} Patient;

Patient patients[MAX_PATIENTS];
int patientCount = 0;

void clearBuffer() {
    while (getchar() != '\n');
}

const char* getRoomName(int roomType) {
    switch (roomType) {
        case 1: return "General Ward ($50/day)";
        case 2: return "Semi-Private ($120/day)";
        case 3: return "ICU ($300/day)";
        default: return "Unknown";
    }
}

float getRoomRate(int roomType) {
    switch (roomType) {
        case 1: return 50.0f;
        case 2: return 120.0f;
        case 3: return 300.0f;
        default: return 50.0f;
    }
}

void seedHospitalData() {
    patients[0].id = 1001;
    strcpy(patients[0].name, "David Miller");
    patients[0].age = 45;
    strcpy(patients[0].gender, "Male");
    strcpy(patients[0].disease, "Hypertension");
    strcpy(patients[0].department, "Cardiology");
    strcpy(patients[0].doctor, "Dr. Robert Vance");
    patients[0].roomType = 2; // Semi-Private
    patients[0].daysAdmitted = 4;
    patients[0].medicineCharges = 240.0f;
    patients[0].isDischarged = 0;
    patients[0].totalBill = 0.0f;

    patients[1].id = 1002;
    strcpy(patients[1].name, "Emma Watson");
    patients[1].age = 29;
    strcpy(patients[1].gender, "Female");
    strcpy(patients[1].disease, "Acute Bronchitis");
    strcpy(patients[1].department, "Pulmonology");
    strcpy(patients[1].doctor, "Dr. Sarah Adams");
    patients[1].roomType = 1; // General Ward
    patients[1].daysAdmitted = 3;
    patients[1].medicineCharges = 110.0f;
    patients[1].isDischarged = 0;
    patients[1].totalBill = 0.0f;

    patients[2].id = 1003;
    strcpy(patients[2].name, "James Wilson");
    patients[2].age = 62;
    strcpy(patients[2].gender, "Male");
    strcpy(patients[2].disease, "Cardiac Arrest");
    strcpy(patients[2].department, "Cardiology");
    strcpy(patients[2].doctor, "Dr. Robert Vance");
    patients[2].roomType = 3; // ICU
    patients[2].daysAdmitted = 5;
    patients[2].medicineCharges = 850.0f;
    patients[2].isDischarged = 1;
    // (5 * 300) + 850 + 200 doctor fee = 2550
    patients[2].totalBill = 2550.0f;

    patientCount = 3;
}

int findPatientIndex(int id) {
    for (int i = 0; i < patientCount; i++) {
        if (patients[i].id == id) {
            return i;
        }
    }
    return -1;
}

void registerPatient() {
    if (patientCount >= MAX_PATIENTS) {
        printf("\n>> Hospital Admission Full! Cannot admit more patients.\n");
        return;
    }

    Patient p;
    printf("\n--- PATIENT ADMISSION REGISTRATION ---\n");
    printf("Enter Patient ID (e.g. 1004): ");
    if (scanf("%d", &p.id) != 1 || p.id <= 0) {
        clearBuffer();
        printf(">> Invalid ID! Must be a positive number.\n");
        return;
    }

    if (findPatientIndex(p.id) != -1) {
        printf(">> Error: Patient ID %d already registered!\n", p.id);
        return;
    }

    clearBuffer();
    printf("Enter Patient Full Name: ");
    fgets(p.name, sizeof(p.name), stdin);
    p.name[strcspn(p.name, "\n")] = '\0';

    printf("Enter Patient Age: ");
    if (scanf("%d", &p.age) != 1 || p.age <= 0 || p.age > 120) {
        clearBuffer();
        printf(">> Invalid Age entered! Registration cancelled.\n");
        return;
    }

    clearBuffer();
    printf("Enter Gender (Male/Female/Other): ");
    fgets(p.gender, sizeof(p.gender), stdin);
    p.gender[strcspn(p.gender, "\n")] = '\0';

    printf("Enter Disease / Diagnosis: ");
    fgets(p.disease, sizeof(p.disease), stdin);
    p.disease[strcspn(p.disease, "\n")] = '\0';

    printf("\nSelect Department:\n");
    printf("1. Cardiology\n2. Orthopedics\n3. Neurology\n4. General Medicine\nEnter choice (1-4): ");
    int deptChoice;
    if (scanf("%d", &deptChoice) != 1 || deptChoice < 1 || deptChoice > 4) {
        clearBuffer();
        printf(">> Invalid department! Defaulting to General Medicine.\n");
        strcpy(p.department, "General Medicine");
        strcpy(p.doctor, "Dr. Emily Stone");
    } else {
        switch (deptChoice) {
            case 1:
                strcpy(p.department, "Cardiology");
                strcpy(p.doctor, "Dr. Robert Vance");
                break;
            case 2:
                strcpy(p.department, "Orthopedics");
                strcpy(p.doctor, "Dr. Alan Grant");
                break;
            case 3:
                strcpy(p.department, "Neurology");
                strcpy(p.doctor, "Dr. Meredith Grey");
                break;
            default:
                strcpy(p.department, "General Medicine");
                strcpy(p.doctor, "Dr. Emily Stone");
                break;
        }
    }

    printf("\nSelect Room Type:\n");
    printf("1. General Ward ($50/day)\n2. Semi-Private Room ($120/day)\n3. ICU Intensive Care ($300/day)\nEnter choice (1-3): ");
    if (scanf("%d", &p.roomType) != 1 || p.roomType < 1 || p.roomType > 3) {
        clearBuffer();
        printf(">> Invalid choice! Defaulting to General Ward.\n");
        p.roomType = 1;
    }

    printf("Enter Number of Days Admitted: ");
    if (scanf("%d", &p.daysAdmitted) != 1 || p.daysAdmitted < 1) {
        clearBuffer();
        p.daysAdmitted = 1;
    }

    printf("Enter Initial Medicine/Pharmacy Charges ($): ");
    if (scanf("%f", &p.medicineCharges) != 1 || p.medicineCharges < 0) {
        clearBuffer();
        p.medicineCharges = 0.0f;
    }

    p.isDischarged = 0;
    p.totalBill = 0.0f;

    patients[patientCount] = p;
    patientCount++;

    printf("\n>> Patient '%s' successfully admitted under %s!\n", p.name, p.doctor);
}

void displayAllPatients() {
    if (patientCount == 0) {
        printf("\n>> No patient records currently stored.\n");
        return;
    }

    printf("\n===================================================================================================\n");
    printf("                                      PATIENT DIRECTORY & STATUS                                   \n");
    printf("===================================================================================================\n");
    printf("%-6s | %-18s | %-4s | %-14s | %-18s | %-11s | %-10s\n",
           "ID", "Name", "Age", "Department", "Assigned Doctor", "Status", "Room Type");
    printf("---------------------------------------------------------------------------------------------------\n");

    for (int i = 0; i < patientCount; i++) {
        char statusStr[20];
        if (patients[i].isDischarged) {
            strcpy(statusStr, "Discharged");
        } else {
            strcpy(statusStr, "Admitted");
        }

        char roomShort[20];
        if (patients[i].roomType == 1) strcpy(roomShort, "Gen Ward");
        else if (patients[i].roomType == 2) strcpy(roomShort, "Semi-Priv");
        else strcpy(roomShort, "ICU");

        printf("%-6d | %-18s | %-4d | %-14s | %-18s | %-11s | %-10s\n",
               patients[i].id,
               patients[i].name,
               patients[i].age,
               patients[i].department,
               patients[i].doctor,
               statusStr,
               roomShort);
    }
    printf("===================================================================================================\n");
}

void searchPatient() {
    int id;
    printf("\nEnter Patient ID to search: ");
    if (scanf("%d", &id) != 1) {
        clearBuffer();
        printf(">> Invalid ID!\n");
        return;
    }

    int idx = findPatientIndex(id);
    if (idx == -1) {
        printf(">> No patient found with ID: %d\n", id);
        return;
    }

    Patient p = patients[idx];
    printf("\n=========================================\n");
    printf("          PATIENT MEDICAL DOSSIER        \n");
    printf("=========================================\n");
    printf("  Patient ID       : %d\n", p.id);
    printf("  Full Name        : %s\n", p.name);
    printf("  Age & Gender     : %d yrs | %s\n", p.age, p.gender);
    printf("  Diagnosis        : %s\n", p.disease);
    printf("  Department       : %s\n", p.department);
    printf("  Consultant Doctor: %s\n", p.doctor);
    printf("  Accommodation    : %s\n", getRoomName(p.roomType));
    printf("  Days in Hospital : %d days\n", p.daysAdmitted);
    printf("  Current Status   : %s\n", p.isDischarged ? "DISCHARGED" : "CURRENTLY ADMITTED");
    if (p.isDischarged) {
        printf("  Settled Bill     : $%.2f\n", p.totalBill);
    }
    printf("=========================================\n");
}

void dischargeAndBilling() {
    int id;
    printf("\nEnter Patient ID for Discharge & Billing: ");
    if (scanf("%d", &id) != 1) {
        clearBuffer();
        printf(">> Invalid ID!\n");
        return;
    }

    int idx = findPatientIndex(id);
    if (idx == -1) {
        printf(">> Patient ID %d not found.\n", id);
        return;
    }

    if (patients[idx].isDischarged) {
        printf(">> Patient '%s' is ALREADY discharged! Settled bill was: $%.2f\n", 
               patients[idx].name, patients[idx].totalBill);
        return;
    }

    float roomRate = getRoomRate(patients[idx].roomType);
    float roomTotal = roomRate * patients[idx].daysAdmitted;
    float doctorFee = 200.00f; // Standard consultation fee
    float grandTotal = roomTotal + doctorFee + patients[idx].medicineCharges;

    patients[idx].totalBill = grandTotal;
    patients[idx].isDischarged = 1;

    printf("\n=======================================================\n");
    printf("           ST. JUDE MEDICAL CENTER - INVOICE           \n");
    printf("=======================================================\n");
    printf("  Patient ID    : %d\n", patients[idx].id);
    printf("  Patient Name  : %s\n", patients[idx].name);
    printf("  Attending Dr. : %s\n", patients[idx].doctor);
    printf("  Days Admitted : %d days @ $%.2f/day\n", patients[idx].daysAdmitted, roomRate);
    printf("-------------------------------------------------------\n");
    printf("  1. Room Rent Charges          : $%.2f\n", roomTotal);
    printf("  2. Specialist Consultation Fee: $%.2f\n", doctorFee);
    printf("  3. Pharmacy / Medicine Costs  : $%.2f\n", patients[idx].medicineCharges);
    printf("-------------------------------------------------------\n");
    printf("  FINAL AMOUNT DUE / PAID       : $%.2f\n", grandTotal);
    printf("=======================================================\n");
    printf(">> Patient marked as DISCHARGED. Account settled.\n");
}

void hospitalStatistics() {
    int activeAdmissions = 0;
    int dischargedCount = 0;
    float totalHospitalRevenue = 0.0f;

    for (int i = 0; i < patientCount; i++) {
        if (patients[i].isDischarged) {
            dischargedCount++;
            totalHospitalRevenue += patients[i].totalBill;
        } else {
            activeAdmissions++;
        }
    }

    printf("\n=========================================\n");
    printf("       HOSPITAL OCCUPANCY & FINANCIALS   \n");
    printf("=========================================\n");
    printf("  Total Patients Handled : %d\n", patientCount);
    printf("  Currently Occupied Beds: %d / %d\n", activeAdmissions, MAX_PATIENTS);
    printf("  Available Beds         : %d\n", MAX_PATIENTS - activeAdmissions);
    printf("  Discharged Patients    : %d\n", dischargedCount);
    printf("  Total Realized Revenue : $%.2f\n", totalHospitalRevenue);
    printf("=========================================\n");
}

int main() {
    seedHospitalData();

    int choice;
    do {
        printf("\n=========================================\n");
        printf("     HOSPITAL PATIENT MANAGEMENT SYSTEM  \n");
        printf("=========================================\n");
        printf("1. View All Patients\n");
        printf("2. Admit New Patient\n");
        printf("3. Search Patient by ID\n");
        printf("4. Discharge Patient & Generate Bill\n");
        printf("5. Hospital Occupancy & Revenue Stats\n");
        printf("6. Exit System\n");
        printf("=========================================\n");
        printf("Enter your choice (1-6): ");

        if (scanf("%d", &choice) != 1) {
            clearBuffer();
            printf(">> Invalid choice! Enter a number between 1 and 6.\n");
            continue;
        }

        switch (choice) {
            case 1:
                displayAllPatients();
                break;
            case 2:
                registerPatient();
                break;
            case 3:
                searchPatient();
                break;
            case 4:
                dischargeAndBilling();
                break;
            case 5:
                hospitalStatistics();
                break;
            case 6:
                printf("\nExiting Hospital System. Wishing health and wellness!\n");
                break;
            default:
                printf("\n>> Invalid option! Please choose 1 to 6.\n");
        }

    } while (choice != 6);

    return 0;
}
